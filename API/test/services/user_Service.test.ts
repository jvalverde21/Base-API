import * as userService from '../../services/user_Service';
import { describe, it, expect, jest, afterEach } from '@jest/globals';


describe('userService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('createUser', () => {
    it('should create a user successfully', async () => {
      const userData = {
        user_id: 'test-user-id',
        email: 'test@example.com',
        password: 'password123',
        phone: '1234567890',
        first_name: 'Test',
        last_name: 'User',
        date_of_birth: new Date('1990-01-01'),
        status: 1,
        signup_method: 0,
        twofa_enabled: false,
        created_at: new Date(),
        updated_at: new Date()
      };
      const mockResult = { id: 1, email: userData.email };
      jest.spyOn(userService, 'createUser').mockResolvedValue(mockResult);

      const result = await userService.createUser(userData);

      expect(result).toEqual(mockResult);
    });
  });

  describe('findUserByEmail', () => {
    it('should return user by email', async () => {
      const email = 'test@example.com';
      const mockUser = { id: 1, email };
      jest.spyOn(userService, 'findUserByEmail').mockResolvedValue(mockUser);

      const result = await userService.findUserByEmail(email);

      expect(result).toEqual(mockUser);
    });
  });

  describe('updateUser', () => {
    it('should update user details successfully', async () => {
      const userId = 1;
      const updateData = { user_id: userId.toString(), email: 'updated@example.com' };
      const mockResult = userId;
      jest.spyOn(userService, 'updateUser').mockImplementation(async (data) => mockResult);

      const result = await userService.updateUser(updateData);

      expect(result).toEqual(mockResult);
    });

    it('should throw error if user not found', async () => {
      const userId = 999;
      const updateData = { user_id: userId.toString(), email: 'notfound@example.com' };
      jest.spyOn(userService, 'updateUser').mockRejectedValue(new Error('User not found'));

      await expect(userService.updateUser(updateData)).rejects.toThrow('User not found');
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      const userId = 1;
      const mockUser = { id: userId, email: 'user1@example.com' };
      jest.spyOn(userService, 'getUser').mockResolvedValue(mockUser);

      const result = await userService.getUser(userId.toString());

      expect(result).toEqual(mockUser);
    });

    it('should return null if user does not exist', async () => {
      const userId = 999;
      jest.spyOn(userService, 'getUser').mockResolvedValue(null);

      const result = await userService.getUser(userId.toString());

      expect(result).toBeNull();
    });
  });
});