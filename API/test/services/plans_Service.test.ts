import { createPlan, getPlanById, getAllPlans, updatePlan } from '../../services/plans_Service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('../../models/plans', () => ({
  getPlansModel: jest.fn(),
}));

const mockCreate : jest.Mock<any> = jest.fn();
const mockFindByPk : jest.Mock<any> = jest.fn();
const mockFindAll : jest.Mock<any> = jest.fn();
const mockUpdate : jest.Mock<any> = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  require('../../models/plans').getPlansModel.mockResolvedValue({
    create: mockCreate,
    findByPk: mockFindByPk,
    findAll: mockFindAll,
    update: mockUpdate,
  });
});

describe('plans_Service', () => {
  describe('createPlan', () => {
    it('should create a new plan', async () => {
      const data = { plan_id: '1', plan_name: 'Gold', price: 100, currency: 'USD', status: 1, created_at: new Date(), updated_at: new Date() };
      mockCreate.mockResolvedValue(data);

      const result = await createPlan(data as any);
      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(data);
    });
  });

  describe('getPlanById', () => {
    it('should return a plan by its ID', async () => {
      const plan = { plan_id: '1', plan_name: 'Gold' };
      mockFindByPk.mockResolvedValue(plan);

      const result = await getPlanById('1');
      expect(mockFindByPk).toHaveBeenCalledWith('1');
      expect(result).toEqual(plan);
    });
  });

  describe('getAllPlans', () => {
    it('should return all plans', async () => {
      const plans = [{ plan_id: '1' }, { plan_id: '2' }];
      mockFindAll.mockResolvedValue(plans);

      const result = await getAllPlans();
      expect(mockFindAll).toHaveBeenCalledWith();
      expect(result).toEqual(plans);
    });
  });

  describe('updatePlan', () => {
    it('should update a plan', async () => {
      const updates = { plan_name: 'Silver' };
      mockUpdate.mockResolvedValue([1]);

      const result = await updatePlan('1', updates);
      expect(mockUpdate).toHaveBeenCalledWith(updates, { where: { plan_id: '1' } });
      expect(result).toBe(1);
    });
  });
});