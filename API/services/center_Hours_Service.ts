import { CenterHoursCreationAttributes } from '../models/center_hours';
import { getCenterHoursModel } from '../models/center_hours';

/**
 * Creates a new center hours record.
 * @param {CenterHoursCreationAttributes} data - The data for the new center hours.
 * @returns {Promise<any>} The created center hours record.
 */
export const createCenterHours = async (data: CenterHoursCreationAttributes): Promise<any> => {
  const model = await getCenterHoursModel();
  return model.create(data);
};

/**
 * Retrieves all center hours for a given center.
 * @param {string} centerId - The center ID.
 * @returns {Promise<any[]>} Array of center hours.
 */
export const getCenterHoursByCenterId = async (centerId: string): Promise<any[]> => {
  const model = await getCenterHoursModel();
  return model.findAll({ where: { center_id: centerId } });
};

/**
 * Updates a center hours record.
 * @param {CenterHoursCreationAttributes} data - The data for the center hours record.
 * @returns {Promise<number>} Number of affected rows.
 */
export const updateCenterHours = async (data: CenterHoursCreationAttributes): Promise<number> => {
  const model = await getCenterHoursModel();
  const [affectedRows] = await model.update(data, { where: { id: data.id } });
  return affectedRows;
};

