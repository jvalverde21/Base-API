import { createClass, getClassById, getAllClasses, updateClass } from '../../services/classes_Service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';


jest.mock('../../models/classes', () => ({
  getClassesModel: jest.fn(),
}));

const mockCreate : jest.Mock<any> = jest.fn();
const mockFindByPk : jest.Mock<any> = jest.fn();
const mockFindAll : jest.Mock<any> = jest.fn();
const mockUpdate : jest.Mock<any> = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  require('../../models/classes').getClassesModel.mockResolvedValue({
    create: mockCreate,
    findByPk: mockFindByPk,
    findAll: mockFindAll,
    update: mockUpdate,
  });
});

describe('classes_Service', () => {
  describe('createClass', () => {
    it('should create a new class', async () => {
      const data = { class_id: '1', class_name: 'Yoga', center_id: 'c1', status: 1, start_time: '08:00', end_time: '09:00', capacity: 20, instructor_id: 'i1', created_at: new Date(), updated_at: new Date() };
      mockCreate.mockResolvedValue(data);

      const result = await createClass(data as any);
      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(data);
    });
  });

  describe('getClassById', () => {
    it('should return a class by its ID', async () => {
      const classObj = { class_id: '1', class_name: 'Yoga' };
      mockFindByPk.mockResolvedValue(classObj);

      const result = await getClassById('1');
      expect(mockFindByPk).toHaveBeenCalledWith('1');
      expect(result).toEqual(classObj);
    });
  });

  describe('getAllClasses', () => {
    it('should return all active classes', async () => {
      const classes = [{ class_id: '1' }, { class_id: '2' }];
      mockFindAll.mockResolvedValue(classes);

      const result = await getAllClasses();
      expect(mockFindAll).toHaveBeenCalledWith({ where: { status: 1 } });
      expect(result).toEqual(classes);
    });
  });

  describe('updateClass', () => {
    it('should update a class', async () => {
      const updates = { class_name: 'Pilates' };
      mockUpdate.mockResolvedValue([1]);

      const result = await updateClass('1', updates);
      expect(mockUpdate).toHaveBeenCalledWith(updates, { where: { class_id: '1' } });
      expect(result).toBe(1);
    });
  });
});