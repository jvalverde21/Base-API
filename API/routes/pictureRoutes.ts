
import express, { Request, Response } from 'express';
import { verifyToken } from '../utilities/middleware';
import { getPhotoUrl, getURLFromBucketToSave } from '../utilities/bucketManager';
import { v4 as uuidv4 } from 'uuid';

/**
 * Picture Routes
 *
 * This module provides endpoints for generating and retrieving pre-signed URLs for picture upload and access in the ACC API.
 *
 * Features:
 * - Generates pre-signed URLs for uploading pictures to storage (e.g., AWS S3).
 * - Retrieves pre-signed URLs for accessing pictures by type and ID.
 * - Supports picture categorization by type (e.g., profile, event, document).
 * - Internationalization (i18n) is supported via the `accept-language` header.
 *
 * Endpoints:
 * - GET /pictures/:type: Generates a pre-signed URL for uploading a new picture of the specified type. Returns the upload URL and a generated picture ID.
 * - GET /pictures/:type/:id: Retrieves a pre-signed URL to access a picture by its type and ID.
 *
 * Security:
 * - No authentication required for generating or retrieving pre-signed URLs (public access).
 * - Input validation for type and ID parameters.
 * - Error handling for invalid input and storage errors.
 */

const pictureRoutes = express.Router();

/**
 * @route GET /pictures/:type
 * @desc Generates a pre-signed URL for uploading a new picture of the specified type.
 * @access Public
 * @param {string} type - The type/category of the picture (URL param).
 * @returns { photoURL: string, id: string } - Pre-signed upload URL and generated picture ID.
 * @errors
 *   401 - If type is missing or invalid.
 *   500 - On server or storage error.
 */
pictureRoutes.get('/pictures/:type', async (req: Request, res: Response) => {
    
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);
  
    try {
  
      if (req.params.type !== undefined && req.params.type !== "") {

        const id = uuidv4();
        const photoURL = await getURLFromBucketToSave(req.params.type + "/" + id + '.jpg', 'image/jpeg');
 
        return res.status(200).json({ photoURL, id });
  
      } else {
        return res.status(401).json({ error: req.i18n.t('InvalidPictureType', { ns: 'errors' }) });
      }
    } catch (error) {
        return res.status(500).json({ error: req.i18n.t('ErrorRetrievingPicture', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    }
  });

  /**
 * @route GET /pictures/:type/:id
 * @desc Retrieves a pre-signed URL to access a picture by its type and ID.
 * @access Public
 * @param {string} type - The type/category of the picture (URL param).
 * @param {string} id - The unique picture ID (URL param).
 * @returns { photoURL: string } - Pre-signed URL to access the picture.
 * @errors
 *   401 - If type or id is missing or invalid.
 *   500 - On server or storage error.
 */
  pictureRoutes.get('/pictures/:type/:id', async (req: Request, res: Response) => {
    
    try {
      const language = req.headers['accept-language'] || 'en';
      if(req.i18n) req.i18n.changeLanguage(language);

      if (req.params.type === undefined || req.params.type === "" ) {
        return res.status(401).json({ error: req.i18n.t('InvalidPictureType', { ns: 'errors' }) });
      }
      
      if (req.params.id === undefined || req.params.id === "" ) {
        return res.status(401).json({ error: req.i18n.t('InvalidPictureId', { ns: 'errors' }) });
      }
  
      const photoURL = await getPhotoUrl(req.params.type + "/" + req.params.id + '.jpg');
      return res.status(200).json({ photoURL });
    
    } catch (error) {       
        return res.status(500).json({ error: req.i18n.t('ErrorRetrievingPicture', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    }
  });

  export default pictureRoutes;