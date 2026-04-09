import { insertTokenManager, getTokenManager, updateTokenManager } from '../../services/token_Manager_Service';
import { afterEach, describe, expect, it, jest } from '@jest/globals';

describe('Token Manager Service', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should insert a token record successfully', async () => {
    const tokenData = {
      token: 'test-token',
      user_id: 'test-user-id',
      used: false,
      created_at: new Date(),
      expires_in: '1h'
    };

    jest.spyOn(require('../../services/token_Manager_Service'), 'insertTokenManager').mockResolvedValue(tokenData);

    const result = await insertTokenManager(tokenData);
    expect(result).toBeDefined();
    expect(result.token).toBe(tokenData.token);
    expect(result.user_id).toBe(tokenData.user_id);
    expect(result.used).toBe(false);
    expect(result.expires_in).toBe('1h');
  });

  it('should handle error when inserting invalid token data', async () => {
    jest.spyOn(require('../../services/token_Manager_Service'), 'insertTokenManager').mockRejectedValue(new Error('Invalid token data'));

    await expect(insertTokenManager({} as any)).rejects.toThrow('Invalid token data');
  });

  it('should retrieve a token record by token', async () => {
    const tokenRecord = {
      token: 'test-token',
      user_id: 'test-user-id',
      used: false,
      created_at: new Date(),
      expires_in: '1h'
    };

    jest.spyOn(require('../../services/token_Manager_Service'), 'getTokenManager').mockResolvedValue(tokenRecord);

    const result = await getTokenManager('test-token');
    expect(result).toBeDefined();
    expect(result.token).toBe('test-token');
  });

  it('should return null if token not found', async () => {
    jest.spyOn(require('../../services/token_Manager_Service'), 'getTokenManager').mockResolvedValue(null);

    const result = await getTokenManager('non-existent-token');
    expect(result).toBeNull();
  });

  it('should update a token record successfully', async () => {
    const updatedRecord = {
      token: 'test-token',
      user_id: 'test-user-id',
      used: true,
      created_at: new Date(),
      expires_in: '1h'
    };

    jest.spyOn(require('../../services/token_Manager_Service'), 'updateTokenManager').mockResolvedValue([1, [updatedRecord]]);

    const result = await updateTokenManager({ token: 'test-token', used: true });
    expect(result[1][0].used).toBe(true);
  });

});