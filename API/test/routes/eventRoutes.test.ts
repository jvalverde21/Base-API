import request from 'supertest';
import express, { Request } from 'express';
import eventRoutes from '../../routes/eventRoutes';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

// Extend Express Request type to include i18n
// (same as userRoutes.test.ts)
declare global {
  namespace Express {
    interface Request {
      i18n?: {
        t: (key: string, opts?: any) => string;
        changeLanguage?: (lang: string) => void;
      };
    }
  }
}

// Mock all database/service functions
jest.mock('../../services/events_Service', () => ({
  createEvent: jest.fn(),
  getEvent: jest.fn(),
  getFutureEvents: jest.fn(),
  updateEvent: jest.fn(),
}));
jest.mock('../../services/user_Events_Service', () => ({
  getUserEventByUserId: jest.fn(),
}));
jest.mock('uuid', () => ({ v4: () => 'mock-uuid' }));

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.i18n = {
    t: (key: string, opts?: any) => key, // simple mock for i18n
    changeLanguage: (lang: string) => {},
  };
  next();
});
app.use(eventRoutes);

describe('Event Routes (unit, no DB inserts)', () => {
  const { createEvent, getEvent, getFutureEvents, updateEvent } = require('../../services/events_Service');
  const { getUserEventByUserId } = require('../../services/user_Events_Service');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /events/:id returns event if found', async () => {
    (getEvent as jest.Mock<any>).mockResolvedValue({ event_id: '1', event_name: 'Test Event' });
    const res = await request(app).get('/events/1');
    expect(res.status).toBe(200);
    expect(res.body.event).toEqual({ event_id: '1', event_name: 'Test Event' });
    expect(getEvent).toHaveBeenCalledWith('1');
  });

  it('GET /events/:id returns 500 on error', async () => {
    (getEvent as jest.Mock<any>).mockRejectedValue(new Error('fail'));
    const res = await request(app).get('/events/1');
    expect(res.status).toBe(500);
    expect(res.body.error).toContain('ErrorRetrievingEvent');
  });

  it('GET /events returns future events', async () => {
    (getFutureEvents as jest.Mock<any>).mockResolvedValue([{ event_id: '1' }]);
    const res = await request(app).get('/events');
    expect(res.status).toBe(200);
    expect(res.body.events).toEqual([{ event_id: '1' }]);
    expect(getFutureEvents).toHaveBeenCalled();
  });

  it('GET /events returns 500 on error', async () => {
    (getFutureEvents as jest.Mock<any>).mockRejectedValue(new Error('fail'));
    const res = await request(app).get('/events');
    expect(res.status).toBe(500);
    expect(res.body.error).toContain('ErrorRetrievingFutureEvents');
  });
  
  it('GET /events/userEvents/:userId returns user events', async () => {
    (getUserEventByUserId as jest.Mock<any>).mockResolvedValue([{ event_id: '1' }]);
    const res = await request(app).get('/events/userEvents/123');
    expect(res.status).toBe(200);
    expect(res.body.userEvents).toEqual([{ event_id: '1' }]);
    expect(getUserEventByUserId).toHaveBeenCalledWith('123');
  });

  it('GET /events/userEvents/:userId returns 500 on error', async () => {
    (getUserEventByUserId as jest.Mock<any>).mockRejectedValue(new Error('fail'));
    const res = await request(app).get('/events/userEvents/123');
    expect(res.status).toBe(500);
    expect(res.body.error).toContain('ErrorRetrievingUserEvents');
  });

  it('POST /events returns 400 if required fields missing', async () => {
    const res = await request(app).post('/events').send({});
    expect(res.status).toBe(400);
    expect(createEvent).not.toHaveBeenCalled();
  });

  it('POST /events creates event if valid', async () => {
    (createEvent as jest.Mock<any>).mockResolvedValue({ event_id: 'mock-uuid', event_name: 'Test', date: '2024-01-01', location: 'Loc' });
    const res = await request(app).post('/events').send({ event_name: 'Test', date: '2024-01-01', location: 'Loc' });
    expect(res.status).toBe(200);
    expect(res.body.event).toEqual({ event_id: 'mock-uuid', event_name: 'Test', date: '2024-01-01', location: 'Loc' });
    expect(createEvent).toHaveBeenCalled();
  });

  it('POST /events returns 500 on error', async () => {
    (createEvent as jest.Mock<any>).mockRejectedValue(new Error('fail'));
    const res = await request(app).post('/events').send({ event_name: 'Test', date: '2024-01-01', location: 'Loc' });
    expect(res.status).toBe(500);
    expect(res.body.error).toContain('ErrorCreatingEvent');
  });

  it('PUT /events returns 401 if event_id missing', async () => {
    const res = await request(app).put('/events').send({ event_id: '' });
    expect(res.status).toBe(401);
    expect(updateEvent).not.toHaveBeenCalled();
  });

  it('PUT /events updates event if valid', async () => {
    (updateEvent as jest.Mock<any>).mockResolvedValue({});
    const res = await request(app).put('/events').send({ event_id: '1', event_name: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('EventUpdated');
    expect(updateEvent).toHaveBeenCalledWith({ event_id: '1', event_name: 'Updated' });
  });

  it('PUT /events returns 500 on error', async () => {
    (updateEvent as jest.Mock<any>).mockRejectedValue(new Error('fail'));
    const res = await request(app).put('/events').send({ event_id: '1', event_name: 'Updated' });
    expect(res.status).toBe(500);
    expect(res.body.error).toContain('ErrorUpdatingEvent');
  });
});
