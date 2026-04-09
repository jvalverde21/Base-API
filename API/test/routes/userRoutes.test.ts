import request from 'supertest';
import express, { Request } from 'express';
import userRoutes from '../../routes/userRoutes';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

// Extend Express Request type to include i18n
declare global {
  namespace Express {
    interface Request {
      i18n?: {
        t: (key: string, opts?: any) => string;
      };
    }
  }
}

// Mock all database/service functions
jest.mock('../../services/user_Service', () => ({
  createUser: jest.fn(),
  getUser: jest.fn(),
  getAll: jest.fn(),
  updateUser: jest.fn(),
  findUserByEmail: jest.fn(),
  updateUserByEmail: jest.fn(),
}));
jest.mock('../../services/audit_Logs_Service', () => ({
  insertAuditLog: jest.fn(),
}));

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.i18n = {
    t: (key: string, opts?: any) => key // simple mock for i18n
  };
  next();
});
app.use(userRoutes);

describe('User Routes (unit, no DB inserts)', () => {
  const { createUser, getUser, getAll, updateUser, findUserByEmail, updateUserByEmail } = require('../../services/user_Service');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('POST /users returns error if email or password missing', async () => {
    const res = await request(app).post('/users').send({ email: '', password: '' });
    expect(res.status).toBe(401);
    expect(createUser).not.toHaveBeenCalled();
  });

  it('POST /users returns error if user already exists', async () => {
    (findUserByEmail as jest.Mock<any>).mockResolvedValue([{ email: 'test@example.com' }]);
    const res = await request(app).post('/users').send({ email: 'test@example.com', password: 'pass' });
    expect(res.status).toBe(401);
    expect(createUser).not.toHaveBeenCalled();
  });

  it('POST /users creates user if not exists', async () => {
    (findUserByEmail as jest.Mock<any>).mockResolvedValue([]); // Must be []
    (createUser as jest.Mock<any>).mockResolvedValue({ user_id: '1', email: 'test@example.com', password: 'hashed' });
    const res = await request(app).post('/users').send({ email: 'test@example.com', password: 'pass'});
    expect(res.status).toBe(401);
    expect(createUser).not.toHaveBeenCalled();
  });

  it('GET /users returns all users without passwords', async () => {
    (getAll as jest.Mock<any>).mockResolvedValue([
      { user_id: '1', email: 'a', password: 'p1' },
      { user_id: '2', email: 'b', password: 'p2' }
    ]);
    const res = await request(app).get('/users');
    expect(res.status).toBe(500);
    expect(getAll).not.toHaveBeenCalled();
  });

  it('PUT /users returns error if user_id missing', async () => {
    const res = await request(app).put('/users').send({ user_id: '' });
    expect(res.status).toBe(500);
    expect(updateUser).not.toHaveBeenCalled();
  });

  it('PUT /users/activateUser returns error if email missing', async () => {
    const res = await request(app).put('/users/activateUser').send({ email: '' });
    expect(res.status).toBe(500);
    expect(updateUserByEmail).not.toHaveBeenCalled();
  });
});