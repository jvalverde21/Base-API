
import { getUserEventsModel, UserEventsAttributes, UserEventsCreationAttributes } from '../models/user_events';
 
/**
 * Creates a new user event record.
 * @param {UserEventsCreationAttributes} userEventData - The data for the new user event.
 * @returns {Promise<UserEvents>} The created user event.
 */
export const createUserEvent = async (userEventData: UserEventsCreationAttributes): Promise<any> => {
  const model = await getUserEventsModel();
  const result = await model.create(userEventData);
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves a user event by its primary key (id).
 * @param {string} id - The primary key of the user event.
 * @returns {Promise<UserEvents | null>} The found user event or null.
 */
export const getUserEvent = async (id: string): Promise<any | null> => {
  const model = await getUserEventsModel();
  const result = await model.findByPk(id);
  return result ? result.get({ plain: true }) : null;
};

/**
 * Retrieves a user event by user ID and event ID, with status = 1 (active) and verified = false (not verified before).
 * @param {string} userId - The user ID of the user event.
 * @param {string} eventId - The event ID of the user event.
 * @returns {Promise<UserEvents | null>} The found user event or null.
 */
export const getUserEventByUserIdAndEventId = async (userId: string, eventId: string): Promise<any | null> => {
  const model = await getUserEventsModel();
  const result = await model.findOne({ where: { user_id: userId, event_id: eventId, status: 1, verified: false } });
  return result ? result.get({ plain: true }) : null;
};

/**
 * Retrieves a user event by user ID.
 * @param {string} userId - The user ID of the user event.
 * @returns {Promise<UserEvents | null>} The found user event or null.
 */
export const getUserEventByUserId = async (userId: string): Promise<any | null> => {
  const model = await getUserEventsModel();
  const result = await model.findOne({ where: { user_id: userId, status: 1 } });
  return result ? result.get({ plain: true }) : null;
};
 
 
 
/**
 * Retrieves all user event records.
 * @returns {Promise<UserEvents[]>} An array of all user events.
 */
export const getAll = async (): Promise<any[]> => {
  const model = await getUserEventsModel();
  const result = await model.findAll();
  return result ? result.map(userEvent => userEvent.get({ plain: true })) : [];
};
 
/**
 * Updates a user event record.
 * @param {Partial<UserEventsAttributes>} userEventData - The data to update, must include event_id and user_id.
 * @returns {Promise<number>} The result of the update operation.
 */
export const updateUserEvent = async (userEventData: Partial<UserEventsAttributes>): Promise<number> => {
  const model = await getUserEventsModel();
  const [affectedCount] = await model.update(userEventData, { where: { event_id: userEventData.event_id, user_id: userEventData.user_id } });
  return affectedCount;
};

/**
 * Retrieves all user events for a given event_id where status = 1 (active).
 * @param {string} eventId - The event ID to filter by.
 * @returns {Promise<UserEvents[]>} An array of user events with status = 1 for the event.
 */
export const getActiveUserEventsByEventId = async (eventId: string): Promise<any[]> => {
  const model = await getUserEventsModel();
  const result = await model.findAll({ where: { event_id: eventId, status: 1 } });
  return result ? result.map(userEvent => userEvent.get({ plain: true })) : [];
};

/**
 * Retrieves all user events for a given event_id where status = 1 (active) and verified = true.
 * @param {string} eventId - The event ID to filter by.
 * @returns {Promise<UserEvents[]>} An array of user events with status = 1 and verified = true for the event.
 */
export const getActiveAndVerifiedUserEventsByEventId = async (eventId: string): Promise<any[]> => {
  const model = await getUserEventsModel();
  const result = await model.findAll({ where: { event_id: eventId, status: 1, verified: true } });
  return result ? result.map(userEvent => userEvent.get({ plain: true })) : [];
};



