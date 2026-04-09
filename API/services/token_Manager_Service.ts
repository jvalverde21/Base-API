import { getTokenManagerModel } from "../models/token_manager";

/**
 * Retrieves a TokenManager by its primary key (token).
 * @param {string} token - The primary key of the TokenManager.
 * @returns {Promise<any | null>} The found TokenManager or null.
 */
export const getTokenManager = async (token: string): Promise<any | null> => {
  const TokenManager = await getTokenManagerModel();
  const tokenManager = await TokenManager.findByPk(token);
  return tokenManager ? tokenManager.get({ plain: true }) : null;
};

/**
 * Inserts a new token record into the TokenManager table.
 * @param {Object} data - The token data to insert (should include token as primary key).
 * @returns {Promise<any>} The created token record.
 */
export const insertTokenManager = async (data: any): Promise<any> => {
  const TokenManager = await getTokenManagerModel();
  const tokenManager = await TokenManager.create(data);
  return tokenManager.get({ plain: true});
};

/**
 * Updates an existing token record in the TokenManager table.
 * @param {Object} data - The token data to update (should include token as primary key).
 * @returns {Promise<[number, any[]]>} The result of the update operation.
 */
export const updateTokenManager = async (data: any): Promise<[number, any[]]> => {
  const TokenManager = await getTokenManagerModel();
  return await TokenManager.update(data, {
    where: { token: data.token },
    returning: true
  });
}

/**
 * Sets a token as inactive in the TokenManager table.
 * @param {string} token - The token to deactivate.
 * @returns {Promise<[number, any[]]>} The result of the update operation.
 */
export const deactivateTokenManager = async (token: string): Promise<[number, any[]]> => {
  const TokenManager = await getTokenManagerModel();
  return await TokenManager.update(
    { used: true },
    {
      where: { token },
      returning: true
    }
  );
}

/**
 * Checks if a token is marked as used in the TokenManager table.
 * @param {string} token - The token to check.
 * @returns {Promise<boolean>} True if the token is used, false otherwise.
 */
export const isTokenUsed = async (token: string): Promise<boolean> => {
  const TokenManager = await getTokenManagerModel();
  const tokenManager = await TokenManager.findOne({ where: { token } });
  let plainTokenManager = tokenManager ? tokenManager.get({ plain: true }) : null;
  return !!(plainTokenManager && plainTokenManager.used);
};

