
import { UsersAttributes, UsersCreationAttributes, getUsersModel } from '../models/users';

async function withRetry<T>(fn: () => Promise<T>, retries = 2, delayMs = 500) {
  let lastError;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) await new Promise(res => setTimeout(res, delayMs));
    }
  }
  throw lastError;
}
 
/**
 * Checks if a user with the given email and password exists and is active.
 * @param {Partial<UsersAttributes>} userData - The user data containing the email and password.
 * @returns {Promise<Users[]>} An array of users matching the email, password, and active status.
 */
export const validUserWthStatus = async (userData: Partial<UsersAttributes>): Promise<any[]> => {
 
  const model = await getUsersModel();
  return await model.findAll({
    where: {
      email: userData.email,
      status: 2,
      password: userData.password
    }
  });
};
 
export const validUser = async (userData: Partial<UsersAttributes>): Promise<any[]> => {
 
  const model = await getUsersModel();
  const result = await model.findAll({
    where: {
      email: userData.email,
      password: userData.password
    }
  });
  return result ? result.map(user => user.get({ plain: true })) : []; 
};
 
 
/**
 * Finds a user by their email address.
 * @param {string} email - The email of the user to find.
 * @returns {Promise<Users | null>} The found user or null.
 */
export const findUserByEmail = async (email: string): Promise<any | null> => {
  const model = await getUsersModel();
  console.log('Finding user with email:', email);
  const result = await model.findOne({ where: { email } });
  console.log('Found user:', result ? result.get({ plain: true }) : null);
  return result ? result.get({ plain: true }) : null;
};
 
 
/**
 * Creates a new user record.
 * @param {UsersCreationAttributes} userData - The data for the new user.
 * @returns {Promise<Users>} The created user.
 */
export const createUser = async (userData: UsersCreationAttributes): Promise<any> => {
  const model = await getUsersModel();
  const result = await model.create(userData);
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves a user by their primary key (id).
 * @param {string} id - The primary key of the user.
 * @returns {Promise<Users | null>} The found user or null.
 */
export const getUser = async (id: string): Promise<any | null> => {
  console.log('Getting user with ID:', id);
  const model = await getUsersModel();
  const result = await withRetry(() => model.findByPk(id));
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves all user records.
 * @returns {Promise<Users[]>} An array of all users.
 */
export const getAll = async (): Promise<any[]> => {
  const model = await getUsersModel();
  const result = await model.findAll();
  return result ? result.map(user => user.get({ plain: true })) : [];
};
 
/**
 * Updates a user record.
 * @param {Partial<UsersAttributes>} userData - The data to update, must include user_id.
 * @returns {Promise<[number, Users[]]>} The result of the update operation.
 */
export const updateUser = async (userData: Partial<UsersAttributes>): Promise<number> => {
  const model = await getUsersModel();
  const [affectedCount] = await model.update(userData, { where: { user_id: userData.user_id } });
  //const updatedUsers = await model.findAll({ where: { user_id: userData.user_id } });
  return affectedCount;
};
 
export const updateUserByEmail = async (userData: Partial<UsersAttributes>): Promise<number> => {
  const model = await getUsersModel();
  const [affectedCount] = await model.update(userData, { where: { email: userData.email } });
  return affectedCount;
};
 
 
/**
 * Resets a user's password by user_id.
 * @param {string} userId - The user_id of the user to reset the password for.
 * @param {string} newPassword - The new password to set (should be hashed before calling).
 * @returns {Promise<[number, any[]]>} The result of the update operation.
 */
export const resetPassword = async (email: string, newPassword: string): Promise<[number, any[]]> => {
  const model = await getUsersModel();
  const [affectedCount] = await model.update(
    { password: newPassword },
    { where: { email: email } }
  );
  const updatedUsers = await model.findAll({ where: { email: email } });
  return [affectedCount, updatedUsers];
};

/**
 * Finds a user by their email address.
 * @param {string} email - The email of the user to find.
 * @returns {Promise<Users | null>} The found user or null.
 */
export const findUserToRecover = async (email: string): Promise<any | null> => {
  const model = await getUsersModel();
  return await model.findOne({ where: { email, signup_method: 0 } });
};