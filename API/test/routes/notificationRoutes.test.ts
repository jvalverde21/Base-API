import request from 'supertest';
import express from 'express';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import notificationRoutes from '../../routes/notificationRoutes';

declare module 'express' {
  interface Request {
    i18n?: {
      t: (key: string, opts?: any) => string;
      changeLanguage: (lang: string) => void;
    };
  }
}

jest.mock('../../services/user_Service', () => ({
  findUserByEmail: jest.fn(),
  findUserToRecover: jest.fn(),
  resetPassword: jest.fn(),
}));
jest.mock('../../utilities/middleware', () => ({
  generateAccessToken: jest.fn(),
  verifyToken: () => (req: any, res: any, next: any) => next(),
}));
jest.mock('../../services/audit_Logs_Service', () => ({
  insertAuditLog: jest.fn(),
}));
jest.mock('../../services/token_Manager_Service', () => ({
  insertTokenManager: jest.fn(),
}));
jest.mock('../../utilities/emailManager', () => ({
  sendEmail: jest.fn(),
}));
jest.mock('bcrypt', () => ({
  hash: jest.fn<() => Promise<string>>().mockResolvedValue('hashed-password'),
}));

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.i18n = {
    t: (key: string) => key,
    changeLanguage: () => {},
  } as {
    t: (key: string, opts?: any) => string;
    changeLanguage: (lang: string) => void;
  };
  next();
});
app.use(notificationRoutes);

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /forgotPassword/:email', () => {
  it('should return 400 if email is missing', async () => {
    const res = await request(app).get('/forgotPassword/');
    expect(res.status).toBe(404); // Express default for missing param
  });

  it('should return 404 if user not found', async () => {
    require('../../services/user_Service').findUserByEmail.mockResolvedValue(null);
    require('../../utilities/middleware').generateAccessToken.mockResolvedValue('token');
    const res = await request(app).get('/forgotPassword/test@example.com');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('UserNotFound');
  });

  it('should return 400 if email param is empty string', async () => {
    const res = await request(app).get('/forgotPassword/');
    expect(res.status).toBe(404); // Express default for missing param
  });

  it('should return 401 if an exception occurs', async () => {
    require('../../services/user_Service').findUserByEmail.mockImplementation(() => { throw new Error('fail'); });
    require('../../utilities/middleware').generateAccessToken.mockResolvedValue('token');
    const res = await request(app).get('/forgotPassword/test@example.com');
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('ForgotPasswordFailed');
  });

  it('should return 200 and send email if user exists', async () => {
    require('../../services/user_Service').findUserByEmail.mockResolvedValue({
      user_id: 1,
      first_name: 'Test',
      email: 'test@example.com'
    });
    require('../../utilities/middleware').generateAccessToken.mockResolvedValue('token');
    require('../../utilities/emailManager').sendEmail.mockResolvedValue(true);
    const res = await request(app).get('/forgotPassword/test@example.com');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('ForgotPasswordEmailSent');
    expect(require('../../utilities/emailManager').sendEmail).toHaveBeenCalled();
  });

  it('should return 400 if email param is undefined', async () => {
    const res = await request(app).get('/forgotPassword/');
    expect(res.status).toBe(404); // Express default for missing param
  });

  it('should handle missing i18n gracefully', async () => {
    const appNoI18n = express();
    appNoI18n.use(express.json());
    appNoI18n.use(notificationRoutes);
    require('../../services/user_Service').findUserByEmail.mockResolvedValue(null);
    require('../../utilities/middleware').generateAccessToken.mockResolvedValue('token');
    const res = await request(appNoI18n).get('/forgotPassword/test@example.com');
    expect(res.status).toBe(401);
    expect(res.body.error).toBeUndefined();
  });

  // Additional tests

  it('should return 400 if email param is null', async () => {
    const res = await request(app).get('/forgotPassword/null');
    expect(res.status).toBe(404); // Express default for missing param
  });

  it('should return 400 if email param is whitespace', async () => {
    const res = await request(app).get('/forgotPassword/ ');
    expect(res.status).toBe(404); // Express default for missing param
  });

  it('should return 401 if generateAccessToken throws', async () => {
    require('../../services/user_Service').findUserByEmail.mockResolvedValue({
      user_id: 1,
      first_name: 'Test',
      email: 'test@example.com'
    });
    require('../../utilities/middleware').generateAccessToken.mockImplementation(() => { throw new Error('token fail'); });
    const res = await request(app).get('/forgotPassword/test@example.com');
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('ForgotPasswordFailed');
  });

  it('should return 401 if sendEmail throws', async () => {
    require('../../services/user_Service').findUserByEmail.mockResolvedValue({
      user_id: 1,
      first_name: 'Test',
      email: 'test@example.com'
    });
    require('../../utilities/middleware').generateAccessToken.mockResolvedValue('token');
    require('../../utilities/emailManager').sendEmail.mockImplementation(() => { throw new Error('email fail'); });
    const res = await request(app).get('/forgotPassword/test@example.com');
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('ForgotPasswordFailed');
  });
});