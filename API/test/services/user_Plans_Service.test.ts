import {
    createUserPlan,
    getUserPlanByUserIdAndPlanId,
    getUserPlansByUserId,
    updateUserPlan
  } from '../../services/user_Plans_Service';
  import { describe, it, expect, jest, afterEach, beforeEach } from '@jest/globals';
  
  
  jest.mock('../../models/user_plans', () => ({
    getUserPlansModel: jest.fn(),
  }));
  
  const mockCreate : jest.Mock<any> = jest.fn();
  const mockFindOne : jest.Mock<any> = jest.fn();
  const mockFindAll : jest.Mock<any> = jest.fn();
  const mockUpdate : jest.Mock<any> = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    require('../../models/user_plans').getUserPlansModel.mockResolvedValue({
      create: mockCreate,
      findOne: mockFindOne,
      findAll: mockFindAll,
      update: mockUpdate,
    });
  });
  
  describe('user_Plans_Service', () => {
    describe('createUserPlan', () => {
      it('should create a new user-plan association', async () => {
        const data = { user_id: 'u1', plan_id: 'p1', status: 1, created_at: new Date(), updated_at: new Date() };
        mockCreate.mockResolvedValue(data);
  
        const result = await createUserPlan(data as any);
        expect(mockCreate).toHaveBeenCalledWith(data);
        expect(result).toEqual(data);
      });
    });
  
    describe('getUserPlanByUserIdAndPlanId', () => {
      it('should return a user-plan association by user_id and plan_id', async () => {
        const userPlan = { user_id: 'u1', plan_id: 'p1', status: 1 };
        mockFindOne.mockResolvedValue(userPlan);
  
        const result = await getUserPlanByUserIdAndPlanId('u1', 'p1');
        expect(mockFindOne).toHaveBeenCalledWith({ where: { user_id: 'u1', plan_id: 'p1' } });
        expect(result).toEqual(userPlan);
      });
    });
  
    describe('getUserPlansByUserId', () => {
      it('should return all plans for a user', async () => {
        const userPlans = [{ user_id: 'u1', plan_id: 'p1' }, { user_id: 'u1', plan_id: 'p2' }];
        mockFindAll.mockResolvedValue(userPlans);
  
        const result = await getUserPlansByUserId('u1');
        expect(mockFindAll).toHaveBeenCalledWith({ where: { user_id: 'u1' } });
        expect(result).toEqual(userPlans);
      });
    });
  
    describe('updateUserPlan', () => {
      it('should update a user-plan association', async () => {
        const updates = { status: 0 };
        mockUpdate.mockResolvedValue([1]);
  
        const result = await updateUserPlan('u1', 'p1', updates);
        expect(mockUpdate).toHaveBeenCalledWith(updates, { where: { user_id: 'u1', plan_id: 'p1' } });
        expect(result).toBe(1);
      });
    });
  });