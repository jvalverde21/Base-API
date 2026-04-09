import { createInstructor, getInstructorById, getAllInstructors, updateInstructor } from '../../services/instructors_Service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../../models/instructors', () => ({
  getInstructorsModel: jest.fn(),
}));

const mockCreate : jest.Mock<any> = jest.fn();
const mockFindByPk : jest.Mock<any> = jest.fn();
const mockFindAll : jest.Mock<any> = jest.fn();
const mockUpdate : jest.Mock<any> = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  require('../../models/instructors').getInstructorsModel.mockResolvedValue({
    create: mockCreate,
    findByPk: mockFindByPk,
    findAll: mockFindAll,
    update: mockUpdate,
  });
});

describe('instructors_Service', () => {
  describe('createInstructor', () => {
    it('should create a new instructor', async () => {
      const data = { instructor_id: '1', first_name: 'John', last_name: 'Doe', center_id: 'c1', status: 1, created_at: new Date(), updated_at: new Date() };
      mockCreate.mockResolvedValue(data);

      const result = await createInstructor(data as any);
      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(data);
    });
  });

  describe('getInstructorById', () => {
    it('should return an instructor by their ID', async () => {
      const instructor = { instructor_id: '1', first_name: 'John' };
      mockFindByPk.mockResolvedValue(instructor);

      const result = await getInstructorById('1');
      expect(mockFindByPk).toHaveBeenCalledWith('1');
      expect(result).toEqual(instructor);
    });
  });

  describe('getAllInstructors', () => {
    it('should return all active instructors', async () => {
      const instructors = [{ instructor_id: '1' }, { instructor_id: '2' }];
      mockFindAll.mockResolvedValue(instructors);

      const result = await getAllInstructors();
      expect(mockFindAll).toHaveBeenCalledWith({ where: { status: 1 } });
      expect(result).toEqual(instructors);
    });
  });

  describe('updateInstructor', () => {
    it('should update an instructor', async () => {
      const updates = { first_name: 'Jane' };
      mockUpdate.mockResolvedValue([1]);

      const result = await updateInstructor('1', updates);
      expect(mockUpdate).toHaveBeenCalledWith(updates, { where: { instructor_id: '1' } });
      expect(result).toBe(1);
    });
  });
});