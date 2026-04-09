import { EventTypesCreationAttributes } from '../models/event_types';
import { getEventTypesModel } from '../models/event_types';

/**
 * Creates a new event type.
 * @param {EventTypesCreationAttributes} data - The data for the new event type.
 * @returns {Promise<any>} The created event type record.
 */
export const createEventType = async (data: EventTypesCreationAttributes): Promise<any> => {
  const model = await getEventTypesModel();
  return model.create(data);
};

/**
 * Retrieves an event type by its ID.
 * @param {string} id - The event type ID.
 * @returns {Promise<any | null>} The found event type or null.
 */
export const getEventTypeById = async (id: string): Promise<any | null> => {
  const model = await getEventTypesModel();
  return model.findByPk(id);
};

/**
 * Retrieves all event types.
 * @returns {Promise<any[]>} Array of all event types.
 */
export const getAllEventTypes = async (): Promise<any[]> => {
  const model = await getEventTypesModel();
  return model.findAll({ where: { status: 1 } });
};

/**
 * Updates an event type.
 * @param {string} id - The event type ID.
 * @param {Partial<EventTypesCreationAttributes>} updates - The fields to update.
 * @returns {Promise<number>} Number of affected rows.
 */
export const updateEventType = async (id: string, updates: Partial<EventTypesCreationAttributes>): Promise<number> => {
  const model = await getEventTypesModel();
  const [affectedRows] = await model.update(updates, { where: { id } });
  return affectedRows;
};
