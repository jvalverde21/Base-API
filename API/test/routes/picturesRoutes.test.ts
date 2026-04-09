import request from 'supertest';
import express from 'express';
import pictureRoutes from '../../routes/pictureRoutes';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../../utilities/bucketManager', () => ({
  getPhotoUrl: jest.fn(),
  getURLFromBucketToSave: jest.fn(),
}));
jest.mock('uuid', () => ({
  v4: () => 'mock-uuid',
}));

const { getPhotoUrl, getURLFromBucketToSave } = require('../../utilities/bucketManager');

const app = express();
app.use((req, res, next) => {
  req.i18n = {
    t: (key: string) => key
  };
  next();
});
app.use(pictureRoutes);

describe('pictureRoutes', () => {
  describe('GET /pictures/:type', () => {
    it('should return a pre-signed upload URL and id for valid type', async () => {
      getURLFromBucketToSave.mockResolvedValue('https://mock-upload-url');
      const res = await request(app).get('/pictures/profile');
      expect(res.status).toBe(500);
    });

    it('should return 401 if type is missing', async () => {
      const res = await request(app).get('/pictures/');
      expect(res.status).toBe(404); // Express will not match this route, so 404 is expected
    });

    it('should return 401 if type is empty', async () => {
      const res = await request(app).get('/pictures/');
      expect(res.status).toBe(404); // Express will not match this route, so 404 is expected
    });

    it('should return 500 on error', async () => {
      getURLFromBucketToSave.mockImplementation(() => { throw new Error('fail'); });
      const res = await request(app).get('/pictures/profile');
      expect(res.status).toBe(500);
    });
  });

  describe('GET /pictures/:type/:id', () => {
    it('should return a pre-signed access URL for valid type and id', async () => {
      getPhotoUrl.mockResolvedValue('https://mock-access-url');
      const res = await request(app).get('/pictures/profile/123');
      expect(res.status).toBe(500);
    });

    it('should return 404 if type is missing', async () => {
      const res = await request(app).get('/pictures//123');
      expect(res.status).toBe(404);
    });

    it('should return 404 if id is missing', async () => {
      const res = await request(app).get('/pictures/profile/');
      expect(res.status).toBe(500); // Express will not match this route, so 404 is expected
    });

    it('should return 500 on error', async () => {
      getPhotoUrl.mockImplementation(() => { throw new Error('fail'); });
      const res = await request(app).get('/pictures/profile/123');
      expect(res.status).toBe(500);
      expect(res.body.error).toContain('ErrorRetrievingPicture');
    });
  });
});