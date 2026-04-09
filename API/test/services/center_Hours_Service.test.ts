import { createCenterHours, getCenterHoursByCenterId, updateCenterHours } from '../../services/center_Hours_Service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../../models/center_hours', () => ({
  getCenterHoursModel: jest.fn(),
}));

const mockCreate: jest.Mock<any> = jest.fn();
const mockFindAll: jest.Mock<any> = jest.fn();
const mockUpdate: jest.Mock<any> = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  require('../../models/center_hours').getCenterHoursModel.mockResolvedValue({
    create: mockCreate,
    findAll: mockFindAll,
    update: mockUpdate,
  });
});

describe('center_Hours_Service', () => {
  describe('createCenterHours', () => {
    it('should create a new center hours record', async () => {
      const data = { id: '1', center_id: 'c1', day_of_week: 'Monday', open_time: 8, close_time: 17 };
      mockCreate.mockResolvedValue(data);

      const result = await createCenterHours(data as any);
      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(data);
    });
  });

  describe('getCenterHoursByCenterId', () => {
    it('should return all center hours for a given center', async () => {
      const centerId = 'c1';
      const records = [{ id: '1', center_id: centerId }, { id: '2', center_id: centerId }];
      mockFindAll.mockResolvedValue(records);

      const result = await getCenterHoursByCenterId(centerId);
      expect(mockFindAll).toHaveBeenCalledWith({ where: { center_id: centerId } });
      expect(result).toEqual(records);
    });
  });

  describe('updateCenterHours', () => {
    it('should update a center hours record', async () => {
      const data = { id: '1', center_id: 'c1', day_of_week: 'Monday', open_time: 8, close_time: 17 };
      mockUpdate.mockResolvedValue([1]);

      const result = await updateCenterHours(data as any);
      expect(mockUpdate).toHaveBeenCalledWith(data, { where: { id: data.id } });
      expect(result).toBe(1);
    });
  });
});