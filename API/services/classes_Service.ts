import { ClassesCreationAttributes } from '../models/classes';
import { getClassesModel } from '../models/classes';

/**
 * Creates a new class.
 * @param {ClassesCreationAttributes} data - The data for the new class.
 * @returns {Promise<any>} The created class record.
 */
export const createClass = async (data: ClassesCreationAttributes): Promise<any> => {
  const model = await getClassesModel();
  return model.create(data);
};

/**
 * Retrieves a class by its ID.
 * @param {string} classId - The class ID.
 * @returns {Promise<any | null>} The found class or null.
 */
export const getClassById = async (classId: string): Promise<any | null> => {
  const model = await getClassesModel();
  return model.findByPk(classId);
};

/**
 * Retrieves all classes.
 * @returns {Promise<any[]>} Array of all classes.
 */
export const getAllClasses = async (): Promise<any[]> => {
  const model = await getClassesModel();
  return model.findAll({ where: { status: 1 } });
};

/**
 * Updates a class.
 * @param {string} classId - The class ID.
 * @param {Partial<ClassesCreationAttributes>} updates - The fields to update.
 * @returns {Promise<number>} Number of affected rows.
 */
export const updateClass = async (classId: string, updates: Partial<ClassesCreationAttributes>): Promise<number> => {
  const model = await getClassesModel();
  const [affectedRows] = await model.update(updates, { where: { class_id: classId } });
  return affectedRows;
};

