
import express, { Request, Response } from 'express';
import { verifyToken } from '../utilities/middleware';
import { v4 as uuidv4 } from 'uuid';
import { createEvent, getEvent, getFutureEvents, updateEvent } from '../services/events_Service';
import { getUserEventByUserId } from '../services/user_Events_Service';

/**
 * Event Routes
 *
 * This module provides endpoints for managing events in the ACC API.
 *
 * Features:
 * - Retrieves event details by ID.
 * - Retrieves future events.
 * - Retrieves user events by user ID.
 * - Internationalization (i18n) is supported via the `accept-language` header.
 *
 * Endpoints:
 * - GET /events/:id: Retrieves event details by its ID.
 * - GET /events/futureEvents: Retrieves future events details.
 * - GET /events/userEvents/:userId: Retrieves user events details by user ID.
 * - POST /events: Creates a new event with provided details.
 * - PUT /events: Updates an existing event with provided details.
 *
 * Security:
 * - No authentication required for retrieving event details (public access).
 * - Input validation for type and ID parameters.
 * - Error handling for invalid input and storage errors.
 */

const eventRoutes = express.Router();

/**
 * @route GET /events/:id
 * @desc Retrieves event details by its ID.
 * @access Public
 * @param {string} id - The ID of the event (URL param).
 * @returns { event: object } - Event details.
 * @errors
 *   401 - If ID is missing or invalid.
 *   500 - On server or storage error.
 */
  eventRoutes.get('/events/:id', async (req: Request, res: Response) => {
    
    try {
      const language = req.headers['accept-language'] || 'en';
      if(req.i18n) req.i18n.changeLanguage(language);
      
      if (req.params.id === undefined || req.params.id === "" ) {
        return res.status(401).json({ error: req.i18n.t('InvalidEventId', { ns: 'errors' }) });
      }
  
      const event = await getEvent(req.params.id as string);
      return res.status(200).json({ event });
    
    } catch (error) {       
        return res.status(500).json({ error: req.i18n.t('ErrorRetrievingEvent', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    }
  });
  
/**
 * @route GET /events/futureEvents
 * @desc Retrieves future events details.
 * @access Public
 * @returns { events: object[] } - Future events details.
 * @errors
 *   500 - On server or storage error.
 */
  eventRoutes.get('/events', async (req: Request, res: Response) => {
    
    try {
      const language = req.headers['accept-language'] || 'en';
      if(req.i18n) req.i18n.changeLanguage(language);
  
      const events = await getFutureEvents();
      return res.status(200).json({ events });
    
    } catch (error) {       
        return res.status(500).json({ error: req.i18n.t('ErrorRetrievingFutureEvents', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    }
  });

  /**
   * @route GET /events/userEvents/:userId
   * @desc Retrieves user events details by user ID.
   * @access Public
   * @param {string} userId - The ID of the user (URL param).
   * @returns { events: object[] } - User events details.
   * @errors
   *   500 - On server or storage error.
   */  
  eventRoutes.get('/events/userEvents/:userId', async (req: Request, res: Response) => {
    
    try {
      const language = req.headers['accept-language'] || 'en';
      if(req.i18n) req.i18n.changeLanguage(language);

      if (req.params.userId === undefined || req.params.userId === "" ) {
        return res.status(401).json({ error: req.i18n.t('InvalidUserId', { ns: 'errors' }) });
      }
        
      const userEvents = await getUserEventByUserId(req.params.userId as string);
      return res.status(200).json({ userEvents });
    
    } catch (error) {       
        return res.status(500).json({ error: req.i18n.t('ErrorRetrievingUserEvents', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    }
  });

  /**
   * @route POST /events
   * @desc Creates a new event.
   * @access Public
   * @param {string} event_name - The name of the event (body param).
   * @param {string} date - The date of the event (body param).
   * @param {string} location - The location of the event (body param).
   * @returns { event: object } - Created event details.
   * @errors
   *  400 - If required fields are missing or invalid.
   *   500 - On server or storage error.
   */  
  eventRoutes.post('/events', async (req: Request, res: Response) => {
    
    try {
      const language = req.headers['accept-language'] || 'en';
      if(req.i18n) req.i18n.changeLanguage(language);

      if(req.body.event_name === undefined || req.body.event_name === "" || req.body.date === undefined || req.body.date === "" || req.body.location === undefined || req.body.location === ""){
        res.status(400).json({ error: req.i18n.t('EventNameRequired', {ns: 'errors'}) + ' ' + req.i18n.t('EventDateRequired', {ns: 'errors'}) + ' ' + req.i18n.t('EventLocationRequired', {ns: 'errors'}) });
        return;
      }

      let newEvent = {
        event_id: uuidv4(),
        event_name: req.body.event_name,
        date: req.body.date,
        status: 1,
        description: req.body.description || null,
        start_time: req.body.start_time,
        end_time: req.body.end_time,
        location: req.body.location,
        maximum_capacity: req.body.maximum_capacity,
        created_at: new Date(),
        updated_at: new Date(),
        id_distrito: req.body.id_distrito,
        event_type_id: req.body.event_type_id,
        price: req.body.price,
        currency: req.body.currency,
        whats_included: req.body.whats_included || null,
        whats_bring: req.body.whats_bring || null,
        cancel_policy: req.body.cancel_policy || null,
        created_by: req.body.created_by || null,
        updated_by: req.body.updated_by || null
      };

      const event = await createEvent(newEvent);
      return res.status(200).json({ event, message: req.i18n.t('EventCreated', {ns: 'common'}) });
    
    } catch (error) {       
        return res.status(500).json({ error: req.i18n.t('ErrorCreatingEvent', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    }
  });

  /**
   * @route PUT /events
   * @desc Updates an existing event.
   * @access Public
   * @param {string} event_id - The ID of the event (body param).
   * @returns { event: object } - Updated event details.
   * @errors
   *  400 - If required fields are missing or invalid.
   *   500 - On server or storage error.
   */    
  eventRoutes.put('/events', async (req: Request, res: Response) => {
    
    try {
      const language = req.headers['accept-language'] || 'en';
      if(req.i18n) req.i18n.changeLanguage(language);

      if (req.body.event_id === undefined || req.body.event_id === "" ) {
        return res.status(401).json({ error: req.i18n.t('InvalidEventId', { ns: 'errors' }) });
      }
      
      await updateEvent(req.body);
      return res.status(200).json({ message: req.i18n.t('EventUpdated', { ns: 'common' }) });
    
    } catch (error) {       
        return res.status(500).json({ error: req.i18n.t('ErrorUpdatingEvent', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    }
  });

  export default eventRoutes;