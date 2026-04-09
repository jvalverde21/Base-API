import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { getSecret } from './awsSecretsManager';
import i18next from 'i18next';
import { deactivateTokenManager, isTokenUsed } from '../services/token_Manager_Service';
import { findUserByEmail } from '../services/user_Service';

 
interface TokenPayload {
  userId?: string;
  username?: string;
  [key: string]: any;
}
 
let tokenSecretCache: any = null;
let cacheTimestamp: number = 0;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour in milliseconds
 
/**
 * middleware.ts
 *
 * Middleware utilities for authentication and authorization.
 *
 * Features:
 * - Loads JWT secret from AWS Secrets Manager or environment variable
 * - JWT access token generation
 * - JWT token verification middleware for Express routes
 *
 */
 
/**
 * Generates a JWT access token for a given payload.
 * @param {object} payload - The payload to encode in the token.
 * @returns {string} JWT token valid for 24 hours.
 */
/**
 * Generates a JWT access token for a given payload.
 * @param {object} payload - The payload to encode in the token.
 * @param {string} [expiresIn='24h'] - Token expiration time (e.g., '1h', '24h').
 * @returns {string} JWT token.
 */
export async function generateAccessToken(payload: object, expiresIn: string  = '24h'): Promise<string> {
 
  let tokenSecret = "";
 
  if (tokenSecretCache && (Date.now() - cacheTimestamp) < CACHE_TTL) {
    tokenSecret = tokenSecretCache;
  } else {
    // Load the JWT secret from AWS Secrets Manager or environment variable
   // const AWS_TOKEN_SECRET = "09f26e402586e2faa8da4c98a35f1b20d6b033c6097befa8be3486a829587fe2f90a832bd3ff9d42710a4da095a2ce285b009f0c3730cd9b8e1af3eb84df6611";
    // If AWS_TOKEN_SECRET is a secret name, it will be fetched from AWS Secrets Manager
   // const token_secret: { TOKEN_SECRET: string } | undefined = await getSecret(AWS_TOKEN_SECRET as string);
   tokenSecret = process.env.TOKEN_SECRET || ''; 
}
 
  if (tokenSecret === '') throw new Error('Token secret not loaded');
  if (expiresIn === '1h')
    return jwt.sign(payload, tokenSecret, { expiresIn: '1h' });
  else
    return jwt.sign(payload, tokenSecret, { expiresIn: '24h' });  
}

/**
 * Express middleware for verifying JWT tokens in request headers.
 *
 * Supports different token types for specialized flows:
 * - "notifications": Requires email in body, checks token usage, deactivates token after use.
 * - "link": Checks token usage for link-based flows.
 * - Default: Verifies token and attaches userId to request.
 *
 * Handles language localization for error messages using i18next.
 *
 * @param {string} [type=''] - Optional token type ("notifications", "link", or default).
 * @returns {Function} Express middleware function.
 *
 * Usage:
 *   app.use(verifyToken()); // Default
 *   app.use(verifyToken('notifications')); // For notification flows
 *   app.use(verifyToken('link')); // For link flows
 */
export function verifyToken(type: string = '') {
  return async function(req: Request, res: Response, next: NextFunction): Promise<void> {
    const authHeader = req.headers['Authorization'] || req.headers['authorization'] || req.header('Authorization') || req.header('authorization');
    const headerStr = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    const token = headerStr && headerStr.split(' ')[1];
    const language = req.headers['accept-language'] || 'en';
    if (req.i18n) req.i18n.changeLanguage(language);

    if (!token) {
      res.status(401).json({ error: req.i18n.t('AccessDenied', { ns: 'errors' }) });
      return;
    }

    try {
      if (type === "notifications") {
        if (!req.body.email) {
          res.status(401).json({ error: req.i18n.t('EmailRequired', { ns: 'errors' }) });
          return;
        }
        const userToActivate = await findUserByEmail(req.body.email);
        if (await isTokenUsed(token)) {
          res.status(401).json({ error: req.i18n.t('InvalidLink', { ns: 'errors' }), status: userToActivate.status });
          return;
        }
      }

      if(type === "link"){
        if(await isTokenUsed(token)) {
          res.status(401).json({ error: req.i18n.t('InvalidLink', { ns: 'errors' }) });          
          return;
        }
      }

      let tokenSecret = '';
      if (tokenSecretCache && (Date.now() - cacheTimestamp) < CACHE_TTL) {
        tokenSecret = tokenSecretCache;
      } else {
        tokenSecret = process.env.TOKEN_SECRET || '';
      }

      if (tokenSecret === '') throw new Error(req.i18n.t('TokenSecretNotLoaded', { ns: 'errors' }));
      const decoded = jwt.verify(token, tokenSecret) as TokenPayload;
      if(type !== "link"){ (req as any).userId = decoded.userId; }

      if (type === "notifications") {
        await deactivateTokenManager(token);
      }

      next();
    } catch (error) {
      res.status(401).json({ error: req.i18n.t('InvalidToken', { ns: 'errors' }) + ' - ' + error });
    }
  };
}
