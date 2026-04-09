import { PlansCreationAttributes } from '../models/plans';
import { getPlansModel } from '../models/plans';

/**
 * Creates a new plan.
 * @param {PlansCreationAttributes} data - The data for the new plan.
 * @returns {Promise<any>} The created plan record.
 */
export const createPlan = async (data: PlansCreationAttributes): Promise<any> => {
  const model = await getPlansModel();
  return model.create(data);
};

/**
 * Retrieves a plan by its ID.
 * @param {string} planId - The plan ID.
 * @returns {Promise<any | null>} The found plan or null.
 */
export const getPlanById = async (planId: string): Promise<any | null> => {
  const model = await getPlansModel();
  return model.findByPk(planId);
};

/**
 * Retrieves all plans.
 * @returns {Promise<any[]>} Array of all plans.
 */
export const getAllPlans = async (): Promise<any[]> => {
  const model = await getPlansModel();
  return model.findAll();
};

/**
 * Updates a plan.
 * @param {string} planId - The plan ID.
 * @param {Partial<PlansCreationAttributes>} updates - The fields to update.
 * @returns {Promise<number>} Number of affected rows.
 */
export const updatePlan = async (planId: string, updates: Partial<PlansCreationAttributes>): Promise<number> => {
  const model = await getPlansModel();
  const [affectedRows] = await model.update(updates, { where: { plan_id: planId } });
  return affectedRows;
};
