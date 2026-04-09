
import { getUserInvitationsModel, UserInvitationsAttributes, UserInvitationsCreationAttributes } from '../models/user_invitations';
 
/**
 * Creates a new user invitation record.
 * @param {UserInvitationsCreationAttributes} userInvitationData - The data for the new user invitation.
 * @returns {Promise<UserInvitations>} The created user invitation.
 */
export const createUserInvitation = async (userInvitationData: UserInvitationsCreationAttributes): Promise<any> => {
  const model = await getUserInvitationsModel();
  const result = await model.create(userInvitationData);
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves a user event by its primary key (id).
 * @param {string} id - The primary key of the user event.
 * @returns {Promise<UserInvitations | null>} The found user invitation or null.
 */
export const getUserInvitation = async (id: string): Promise<any | null> => {
  const model = await getUserInvitationsModel();
  const result = await model.findByPk(id);
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves all user invitation records.
 * @returns {Promise<UserInvitations[]>} An array of all user invitations.
 */
export const getAll = async (): Promise<any[]> => {
  const model = await getUserInvitationsModel();
  const result = await model.findAll();
  return result ? result.map(userInvitation => userInvitation.get({ plain: true })) : [];
};
 
/**
 * Updates a user invitation record.
 * @param {Partial<UserInvitationsAttributes>} userInvitationData - The data to update, must include invitation_id and user_id.
 * @returns {Promise<number>} The result of the update operation.
 */
export const updateUserInvitation = async (userInvitationData: Partial<UserInvitationsAttributes>): Promise<number> => {
  const model = await getUserInvitationsModel();
  const [affectedCount] = await model.update(userInvitationData, { where: { invitation_id: userInvitationData.invitation_id, user_id: userInvitationData.user_id } });
  return affectedCount;
};


