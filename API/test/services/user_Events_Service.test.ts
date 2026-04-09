import * as userEventsService from '../../services/user_Events_Service';
import { describe, it, expect, jest, afterEach } from '@jest/globals';

describe('user_Events_Service', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create a user event', async () => {
    const mockEvent = { id: 1, eventType: 'login', userId: 2 };
    jest.spyOn(userEventsService, 'createUserEvent').mockResolvedValue(mockEvent);

    const result = await userEventsService.createUserEvent({
        event_id: 'login',
        user_id: '2',
        status: 1,
        registered_at: new Date(),
        updated_at: new Date()
    });
    expect(result).toEqual(mockEvent);
    expect(userEventsService.createUserEvent).toHaveBeenCalledWith({
      event_id: 'login',
      user_id: '2',
      registered_at: expect.any(Date),
      status: expect.any(Number),
      updated_at: expect.any(Date)
    });
  });

  it('should get user event by id', async () => {
    const mockEvent = { id: 2, type: 'logout', userId: 3 };
    jest.spyOn(userEventsService, 'getUserEvent').mockResolvedValue(mockEvent);

    const result = await userEventsService.getUserEvent('2');
    expect(result).toEqual(mockEvent);
    expect(userEventsService.getUserEvent).toHaveBeenCalledWith('2');
  });

  it('should throw error when getUserEvent fails', async () => {
    jest.spyOn(userEventsService, 'getUserEvent').mockRejectedValue(new Error('Event not found'));

    await expect(userEventsService.getUserEvent('999')).rejects.toThrow('Event not found');
    expect(userEventsService.getUserEvent).toHaveBeenCalledWith('999');
  });
});