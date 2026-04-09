import userAuthentication from '../../routes/authRoutes';
import { Request, Response } from 'express';
import { describe, expect, it, jest } from '@jest/globals';

describe('userAuthentication', () => {
 it('should call next if token is valid', () => {
    const req = { headers: { authorization: 'Bearer validtoken' } } as Request;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;
    const next = jest.fn();

    userAuthentication(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});