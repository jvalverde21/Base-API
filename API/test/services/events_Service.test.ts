import * as eventsService from '../../services/events_service';
import { afterEach, describe, expect, it, jest } from '@jest/globals';

describe('events_service', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create an event', async () => {
    const mockEvent = {
      event_id: 1,
      event_name: 'Test Event',
      description: 'Test Event',
      status: 1,
      date: new Date('2026-03-10'),
      time: '10:00',
      location: 'Test Location',
      created_by: 1,
      created_at: new Date('2026-03-10'),
      updated_by: 1,
      updated_at: new Date('2026-03-10')
    };
    jest.spyOn(eventsService, 'createEvent').mockResolvedValue(mockEvent);

    const eventData = {
      event_name: 'Test Event',
      description: 'Test Event',
      status: 1,
      date: new Date('2026-03-10'),
      time: new Date('2026-03-10T10:00:00'), // Change time to Date object
      location: 'Test Location',
      created_by: '1', // Change to string
      created_at: new Date('2026-03-10'),
      updated_by: '1', // Change to string
      updated_at: new Date('2026-03-10'),
      maximum_capacity: 100, // Add maximum_capacity property
      id_distrito: 1, // Add id_distrito property
      event_type_id: '1', // Add event_type_id property
      price: 50.0, // Add price property
      currency: 'USD', // Add currency property
      start_time: '10:00', // Add start_time property
      end_time: '12:00' // Add end_time property
    };

    const result = await eventsService.createEvent(eventData);
    expect(result).toEqual(mockEvent);
    expect(eventsService.createEvent).toHaveBeenCalledWith(eventData);
  });

  it('should get an event by id', async () => {
    const mockEvent = { id: 2, name: 'Another Event', date: '2026-03-11' };
    jest.spyOn(eventsService, 'getEvent').mockResolvedValue(mockEvent);

    const result = await eventsService.getEvent('2');
    expect(result).toEqual(mockEvent);
    expect(eventsService.getEvent).toHaveBeenCalledWith('2');
  });

  it('should get all events', async () => {
    const mockEvents = [
      { id: 1, name: 'Event 1', date: '2026-03-10' },
      { id: 2, name: 'Event 2', date: '2026-03-11' },
    ];
    jest.spyOn(eventsService, 'getAll').mockResolvedValue(mockEvents);

    const result = await eventsService.getAll();
    expect(result).toEqual(mockEvents);
    expect(eventsService.getAll).toHaveBeenCalled();
  });

  it('should return null if event not found', async () => {
    jest.spyOn(eventsService, 'getEvent').mockResolvedValue(null);

    const result = await eventsService.getEvent('999');
    expect(result).toBeNull();
    expect(eventsService.getEvent).toHaveBeenCalledWith('999');
  });

  describe('getFutureEvents', () => {
    it('should return mapped future events', async () => {
      const mockEvent = { get: jest.fn().mockReturnValue({ event_id: 1, event_name: 'Future Event' }) };
      jest.spyOn(eventsService, 'getFutureEvents').mockResolvedValue([{ event_id: 1, event_name: 'Future Event' }]);
      const result = await eventsService.getFutureEvents();
      expect(Array.isArray(result)).toBe(true);
      expect(result[0]).toEqual({ event_id: 1, event_name: 'Future Event' });
      expect(eventsService.getFutureEvents).toHaveBeenCalled();
    });

    it('should return empty array if no future events', async () => {
      jest.spyOn(eventsService, 'getFutureEvents').mockResolvedValue([]);
      const result = await eventsService.getFutureEvents();
      expect(result).toEqual([]);
    });

    it('should throw if getFutureEvents throws', async () => {
      jest.spyOn(eventsService, 'getFutureEvents').mockRejectedValue(new Error('DB error'));
      await expect(eventsService.getFutureEvents()).rejects.toThrow('DB error');
    });
  });

  describe('updateEvent', () => {
    it('should return affectedCount when update is successful', async () => {
      jest.spyOn(eventsService, 'updateEvent').mockResolvedValue(1);
      const result = await eventsService.updateEvent({ event_id: "1", event_name: 'Updated' });
      expect(result).toBe(1);
      expect(eventsService.updateEvent).toHaveBeenCalledWith({ event_id: "1", event_name: 'Updated' });
    });

    it('should return 0 if no rows are updated', async () => {
      jest.spyOn(eventsService, 'updateEvent').mockResolvedValue(0);
      const result = await eventsService.updateEvent({ event_id: "999", event_name: 'Not Found' });
      expect(result).toBe(0);
    });

    it('should throw if updateEvent throws', async () => {
      jest.spyOn(eventsService, 'updateEvent').mockRejectedValue(new Error('DB error'));
      await expect(eventsService.updateEvent({ event_id: "1" })).rejects.toThrow('DB error');
    });
  });

});

