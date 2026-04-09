import request from 'supertest';
import express from 'express';
import twofaRoutes from '../../routes/twofaRoutes';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../../services/user_Service', () => ({
  getUser: jest.fn(),
  updateUser: jest.fn(),
}));
jest.mock('../../utilities/middleware', () => ({
  verifyToken: () => (req: any, res: any, next: any) => next(),
}));
jest.mock('../../utilities/snsTokenManager', () => ({
  SnsTokenManager: {
    sendToken: jest.fn(),
    validateToken: jest.fn(),
  },
}));
jest.mock('../../utilities/qrCodeManager', () => ({
  generateEventUserQR: jest.fn(),
  validateEventUserQR: jest.fn(),
}));
jest.mock('../../services/user_Events_Service', () => ({
  getUserEventByUserIdAndEventId: jest.fn(),
  updateUserEvent: jest.fn(),
}));
jest.mock('../../services/events_Service', () => ({
  getEvent: jest.fn(),
}));

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.i18n = {
    t: (key: string) => key,
    changeLanguage: () => {},
  } as { t: (key: string) => string; changeLanguage: () => void };
  next();
});
app.use(twofaRoutes);

describe('POST /twofa/validateQR', () => {
  it('should return 400 if eventId or userId is missing', async () => {
    const res = await request(app).post('/twofa/validateQR').send({ qrString: 'test' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('EventIdAndUserIdRequired');
  });

  it('should return 400 if qrString is missing', async () => {
    const res = await request(app).post('/twofa/validateQR').send({ eventId: '1', userId: '1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('CodeRequired');
  });

  it('should return 404 if user-event association is not found', async () => {
    require('../../services/user_Events_Service').getUserEventByUserIdAndEventId.mockResolvedValue(null);
    const res = await request(app).post('/twofa/validateQR').send({ qrString: '{"eventId":"1","userId":"1"}', eventId: '1', userId: '1' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('UserEventNotFound');
  });

  it('should return 200 and valid=true if QR is valid', async () => {
    require('../../services/user_Events_Service').getUserEventByUserIdAndEventId.mockResolvedValue({ user_id: '1', event_id: '1' });
    require('../../utilities/qrCodeManager').validateEventUserQR.mockReturnValue(true);
    const res = await request(app).post('/twofa/validateQR').send({ qrString: '{"eventId":"1","userId":"1"}', eventId: '1', userId: '1' });
    expect(res.status).toBe(200);
    expect(res.body.valid).toBe(true);
    expect(require('../../services/user_Events_Service').updateUserEvent).toHaveBeenCalled();
  });

  it('should return 200 and valid=false if QR is invalid', async () => {
    require('../../services/user_Events_Service').getUserEventByUserIdAndEventId.mockResolvedValue({ user_id: '1', event_id: '1' });
    require('../../utilities/qrCodeManager').validateEventUserQR.mockReturnValue(false);
    const res = await request(app).post('/twofa/validateQR').send({ qrString: '{"eventId":"1","userId":"1"}', eventId: '1', userId: '1' });
    expect(res.status).toBe(200);
    expect(res.body.valid).toBe(false);
  });

  it('should return 500 on server error', async () => {
    require('../../services/user_Events_Service').getUserEventByUserIdAndEventId.mockImplementation(() => { throw new Error('fail'); });
    const res = await request(app).post('/twofa/validateQR').send({ qrString: '{"eventId":"1","userId":"1"}', eventId: '1', userId: '1' });
    expect(res.status).toBe(500);
    expect(res.body.error).toContain('QrValidationError');
  });
});