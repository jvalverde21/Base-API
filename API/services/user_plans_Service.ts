import { UserPlansCreationAttributes } from '../models/user_plans';
import { getUserPlansModel } from '../models/user_plans';

/**
 * Creates a new user-plan association.
 * @param {UserPlansCreationAttributes} data - The data for the new user-plan.
 * @returns {Promise<any>} The created user-plan record.
 */
export const createUserPlan = async (data: UserPlansCreationAttributes): Promise<any> => {
  const model = await getUserPlansModel();
  return model.create(data);
};

/**
 * Retrieves a user-plan association by user_id and plan_id.
 * @param {string} userId - The user ID.
 * @param {string} planId - The plan ID.
 * @returns {Promise<any | null>} The found user-plan or null.
 */
export const getUserPlanByUserIdAndPlanId = async (userId: string, planId: string): Promise<any | null> => {
  const model = await getUserPlansModel();
  return model.findOne({ where: { user_id: userId, plan_id: planId } });
};

/**
 * Retrieves all plans for a user.
 * @param {string} userId - The user ID.
 * @returns {Promise<any[]>} Array of user-plan associations.
 */
export const getUserPlansByUserId = async (userId: string): Promise<any[]> => {
  const model = await getUserPlansModel();
  return model.findAll({ where: { user_id: userId } });
};

/**
 * Updates a user-plan association.
 * @param {string} userId - The user ID.
 * @param {string} planId - The plan ID.
 * @param {Partial<UserPlansCreationAttributes>} updates - The fields to update.
 * @returns {Promise<number>} Number of affected rows.
 */
export const updateUserPlan = async (
  userId: string,
  planId: string,
  updates: Partial<UserPlansCreationAttributes>
): Promise<number> => {
  const model = await getUserPlansModel();
  const [affectedRows] = await model.update(updates, { where: { user_id: userId, plan_id: planId } });
  return affectedRows;
};

