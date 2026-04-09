import { InstructorsCreationAttributes } from '../models/instructors';
import { getInstructorsModel } from '../models/instructors';

/**
 * Creates a new instructor.
 * @param {InstructorsCreationAttributes} data - The data for the new instructor.
 * @returns {Promise<any>} The created instructor record.
 */
export const createInstructor = async (data: InstructorsCreationAttributes): Promise<any> => {
  const model = await getInstructorsModel();
  return model.create(data);
};

/**
 * Retrieves an instructor by their ID.
 * @param {string} instructorId - The instructor ID.
 * @returns {Promise<any | null>} The found instructor or null.
 */
export const getInstructorById = async (instructorId: string): Promise<any | null> => {
  const model = await getInstructorsModel();
  return model.findByPk(instructorId);
};

/**
 * Retrieves all instructors.
 * @returns {Promise<any[]>} Array of all instructors.
 */
export const getAllInstructors = async (): Promise<any[]> => {
  const model = await getInstructorsModel();
  return model.findAll({ where: { status: 1 } });
};

/**
 * Updates an instructor.
 * @param {string} instructorId - The instructor ID.
 * @param {Partial<InstructorsCreationAttributes>} updates - The fields to update.
 * @returns {Promise<number>} Number of affected rows.
 */
export const updateInstructor = async (instructorId: string, updates: Partial<InstructorsCreationAttributes>): Promise<number> => {
  const model = await getInstructorsModel();
  const [affectedRows] = await model.update(updates, { where: { instructor_id: instructorId } });
  return affectedRows;
};
