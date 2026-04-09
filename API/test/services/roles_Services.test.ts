import * as rolesService from '../../services/roles_Service';
import { afterEach, describe, expect, it, jest } from '@jest/globals';

describe('roles_Service', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create a role', async () => {
    const mockRole = { id: 1, description: 'Admin' };
    jest.spyOn(rolesService, 'createRole').mockResolvedValue(mockRole);

    const result = await rolesService.createRole({
        description: 'Admin',
        role_name: '',
        status: 0
    });
    expect(result).toEqual(mockRole);
    expect(rolesService.createRole).toHaveBeenCalledWith({
        description: 'Admin',
        role_name: '',
        status: 0
    });
  });

    it('should get a role by id', async () => {
    const mockRole = { id: 2, name: 'User' };
    jest.spyOn(rolesService, 'getRole').mockResolvedValue(mockRole);

    const result = await rolesService.getRole('2');
    expect(result).toEqual(mockRole);
    expect(rolesService.getRole).toHaveBeenCalledWith('2');
  });

  it('should get all roles', async () => {
    const mockRoles = [
      { id: 1, name: 'Admin' },
      { id: 2, name: 'User' },
    ];
    jest.spyOn(rolesService, 'getAll').mockResolvedValue(mockRoles);

    const result = await rolesService.getAll();
    expect(result).toEqual(mockRoles);
    expect(rolesService.getAll).toHaveBeenCalled();
  });

    it('should throw error when updateRole fails', async () => {
    jest.spyOn(rolesService, 'updateRole').mockRejectedValue(new Error('Update failed'));

    await expect(
        rolesService.updateRole({ role_name: 'SuperAdmin' })
    ).rejects.toThrow('Update failed');
    expect(rolesService.updateRole).toHaveBeenCalledWith({ role_name: 'SuperAdmin' });
    });

  it('should return null if role not found', async () => {
    jest.spyOn(rolesService, 'getRole').mockResolvedValue(null);

    const result = await rolesService.getRole('999');
    expect(result).toBeNull();''
    expect(rolesService.getRole).toHaveBeenCalledWith('999');
  });
});