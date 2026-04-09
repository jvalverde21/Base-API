
import { getRolesModel, RolesAttributes, RolesCreationAttributes } from '../models/roles';
 
/**
 * Creates a new role record.
 * @param {RolesCreationAttributes} roleData - The data for the new role.
 * @returns {Promise<Roles>} The created role.
 */
export const createRole = async (roleData: RolesCreationAttributes): Promise<any> => {
  const model = await getRolesModel();
  const result = await model.create(roleData);
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves a role by its primary key (id).
 * @param {string} id - The primary key of the role.
 * @returns {Promise<Roles | null>} The found role or null.
 */
export const getRole = async (id: string): Promise<any | null> => {
  const model = await getRolesModel();
  const result = await model.findByPk(id);
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves all role records.
 * @returns {Promise<Roles[]>} An array of all roles.
 */
export const getAll = async (): Promise<any[]> => {
  const model = await getRolesModel();
  const result = await model.findAll();
  return result ? result.map(role => role.get({ plain: true })) : [];
};
 
/**
 * Updates a role record.
 * @param {Partial<RolesAttributes>} roleData - The data to update, must include role_id.
 * @returns {Promise<number>} The result of the update operation.
 */
export const updateRole = async (roleData: Partial<RolesAttributes>): Promise<number> => {
  const model = await getRolesModel();
  const [affectedCount] = await model.update(roleData, { where: { role_id: roleData.role_id } });
  return affectedCount;
};



