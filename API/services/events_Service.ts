
import { getEventTypesModel } from '../models/event_types';
import { EventsAttributes, EventsCreationAttributes, getEventsModel } from '../models/events';
import { Op } from 'sequelize';
 
/**
 * Creates a new event record.
 * @param {EventsCreationAttributes} eventData - The data for the new event.
 * @returns {Promise<Events>} The created event.
 */
export const createEvent = async (eventData: EventsCreationAttributes): Promise<any> => {
  const model = await getEventsModel();
  const result = await model.create(eventData);
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves an event by its primary key (id).
 * @param {string} id - The primary key of the event.
 * @returns {Promise<Events | null>} The found event or null.
 */
export const getEvent = async (id: string): Promise<any | null> => {
  const [model, EventTypes] = await Promise.all([getEventsModel(), getEventTypesModel()]);
  model.belongsTo(EventTypes, { foreignKey: 'event_type_id', as: 'eventType' });
  const result = await model.findByPk(id, {
    include: [
      {
        model: EventTypes,
        as: 'eventType',
        attributes: ['event_type'] // fields you want from event_types
      }
    ]
  });
  return result ? result.get({ plain: true }) : null;
};
 
/**
 * Retrieves all event records.
 * @returns {Promise<Events[]>} An array of all events.
 */
export const getAll = async (): Promise<any[]> => {
  const [model, EventTypes] = await Promise.all([getEventsModel(), getEventTypesModel()]);
  model.belongsTo(EventTypes, { foreignKey: 'event_type_id', as: 'eventType'});
  const result = await model.findAll({
    include: [
      {
        model: EventTypes,
        as: 'eventType',
        attributes: ['event_type'] // fields you want from event_types
      }
    ]
  });
  return result ? result.map(event => event.get({ plain: true })) : [];
};

 
/**
 * Retrieves the future events (events with a date greater than the current date).
 * @returns {Promise<Events[]>} An array of future events.
 */
export async function getFutureEvents(): Promise<any[]> {
  const now = new Date();
  const [model, EventTypes] = await Promise.all([getEventsModel(), getEventTypesModel()]);
  model.belongsTo(EventTypes, { foreignKey: 'event_type_id' });
  const result = await model.findAll({
    where: { date: { [Op.gt]: now }, status: 1 },
    include: [
      {
        model: EventTypes,
        as: 'event_type',
        attributes: ['event_type']
      }
    ]
  });
  return result ? result.map(event => event.get({ plain: true })) : [];
}

/**
 * Updates an event record.
 * @param {Partial<EventsAttributes>} eventData - The data to update, must include event_id.
 * @returns {Promise<number>} The result of the update operation.
 */
export const updateEvent = async (eventData: Partial<EventsAttributes>): Promise<number> => {
  const model = await getEventsModel();
  const [affectedCount] = await model.update(eventData, { where: { event_id: eventData.event_id } });
  return affectedCount;
};



