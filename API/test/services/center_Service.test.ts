import { createCenter, getCenterById, getAllCenters, updateCenter } from '../../services/centers_Service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../../models/centers', () => ({
  getCentersModel: jest.fn(),
}));

const mockCreate : jest.Mock<any> = jest.fn();
const mockFindByPk : jest.Mock<any> = jest.fn();
const mockFindAll : jest.Mock<any> = jest.fn();
const mockUpdate : jest.Mock<any> = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  require('../../models/centers').getCentersModel.mockResolvedValue({
    create: mockCreate,
    findByPk: mockFindByPk,
    findAll: mockFindAll,
    update: mockUpdate,
  });
});

describe('centers_Service', () => {
  describe('createCenter', () => {
    it('should create a new center', async () => {
      const data = { center_id: '1', center_name: 'Center 1', address: 'Address', id_distrito: 1, status: 1, created_at: new Date(), updated_at: new Date() };
      mockCreate.mockResolvedValue(data);

      const result = await createCenter(data as any);
      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(data);
    });
  });

  describe('getCenterById', () => {
    it('should return a center by its ID', async () => {
      const center = { center_id: '1', center_name: 'Center 1' };
      mockFindByPk.mockResolvedValue(center);

      const result = await getCenterById('1');
      expect(mockFindByPk).toHaveBeenCalledWith('1');
      expect(result).toEqual(center);
    });
  });

  describe('getAllCenters', () => {
    it('should return all active centers', async () => {
      const centers = [{ center_id: '1' }, { center_id: '2' }];
      mockFindAll.mockResolvedValue(centers);

      const result = await getAllCenters();
      expect(mockFindAll).toHaveBeenCalledWith({ where: { status: 1 } });
      expect(result).toEqual(centers);
    });
  });

  describe('updateCenter', () => {
    it('should update a center', async () => {
      const data = { center_id: '1', center_name: 'Updated Center' };
      mockUpdate.mockResolvedValue([1]);

      const result = await updateCenter(data as any);
      expect(mockUpdate).toHaveBeenCalledWith(data, { where: { center_id: data.center_id } });
      expect(result).toBe(1);
    });
  });
});