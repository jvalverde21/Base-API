import { where } from 'sequelize';
import { CentersCreationAttributes } from '../models/centers';
import { getCentersModel } from '../models/centers';

/**
 * Creates a new center.
 * @param {CentersCreationAttributes} data - The data for the new center.
 * @returns {Promise<any>} The created center record.
 */
export const createCenter = async (data: CentersCreationAttributes): Promise<any> => {
  const model = await getCentersModel();
  return model.create(data);
};

/**
 * Retrieves a center by its ID.
 * @param {string} centerId - The center ID.
 * @returns {Promise<any | null>} The found center or null.
 */
export const getCenterById = async (centerId: string): Promise<any | null> => {
  const model = await getCentersModel();
  return model.findByPk(centerId);
};

/**
 * Retrieves all centers.
 * @returns {Promise<any[]>} Array of all centers.
 */
export const getAllCenters = async (): Promise<any[]> => {
  const model = await getCentersModel();
  return model.findAll({ where: { status: 1 } });
};

/**
 * Updates a center.
 * @param {CentersCreationAttributes} data - The data for the center.
 * @returns {Promise<number>} Number of affected rows.
 */
export const updateCenter = async (data: CentersCreationAttributes): Promise<number> => {
  const model = await getCentersModel();
  const [affectedRows] = await model.update(data, { where: { center_id: data.center_id } });
  return affectedRows;
};

