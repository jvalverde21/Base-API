import { createEventType, getEventTypeById, getAllEventTypes, updateEventType } from '../../services/event_Types_Service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../../models/event_types', () => ({
  getEventTypesModel: jest.fn(),
}));

const mockCreate : jest.Mock<any> = jest.fn();
const mockFindByPk : jest.Mock<any> = jest.fn();
const mockFindAll : jest.Mock<any> = jest.fn();
const mockUpdate : jest.Mock<any> = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  require('../../models/event_types').getEventTypesModel.mockResolvedValue({
    create: mockCreate,
    findByPk: mockFindByPk,
    findAll: mockFindAll,
    update: mockUpdate,
  });
});

describe('event_Types_Service', () => {
  describe('createEventType', () => {
    it('should create a new event type', async () => {
      const data = { id: '1', event_type: 'Workshop', status: 1, created_at: new Date(), updated_at: new Date() };
      mockCreate.mockResolvedValue(data);

      const result = await createEventType(data as any);
      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(data);
    });
  });

  describe('getEventTypeById', () => {
    it('should return an event type by its ID', async () => {
      const eventType = { id: '1', event_type: 'Workshop' };
      mockFindByPk.mockResolvedValue(eventType);

      const result = await getEventTypeById('1');
      expect(mockFindByPk).toHaveBeenCalledWith('1');
      expect(result).toEqual(eventType);
    });
  });

  describe('getAllEventTypes', () => {
    it('should return all active event types', async () => {
      const eventTypes = [{ id: '1' }, { id: '2' }];
      mockFindAll.mockResolvedValue(eventTypes);

      const result = await getAllEventTypes();
      expect(mockFindAll).toHaveBeenCalledWith({ where: { status: 1 } });
      expect(result).toEqual(eventTypes);
    });
  });

  describe('updateEventType', () => {
    it('should update an event type', async () => {
      const updates = { event_type: 'Seminar' };
      mockUpdate.mockResolvedValue([1]);

      const result = await updateEventType('1', updates);
      expect(mockUpdate).toHaveBeenCalledWith(updates, { where: { id: '1' } });
      expect(result).toBe(1);
    });
  });
});