import express, { Request, Response } from 'express';
import { findUserByEmail } from '../services/user_Service';
import bcrypt from 'bcrypt';
import { generateAccessToken } from '../utilities/middleware';
import { insertAuditLog } from '../services/audit_Logs_Service';
import { v4 as uuidv4 } from 'uuid';
import { OAuth2Client } from 'google-auth-library/build/src/auth/oauth2client';
import appleSignin from 'apple-signin-auth';
/**
 * Auth Routes
 *
 * This module provides authentication endpoints for the ACC API, supporting:
 * - Email and password authentication
 * - Google ID authentication
 * 
 * - Apple ID authentication
 *
 * Endpoints:
 * - POST /userAuthentication: Authenticate with email and password. Returns user info and JWT token.
 * - POST /api/auth/google: Authenticate with Google ID token. Returns user info.
 * - POST /api/auth/apple: Authenticate with Apple ID authorization code. Returns user info and tokens.
 *
 * Security:
 * - Passwords are hashed and never returned in responses.
 * - JWT tokens are issued on successful authentication and must be used for protected endpoints.
 * - Audit logs are created for authentication attempts.
 * - Internationalization (i18n) is supported via the `accept-language` header.
 */

const authRoutes = express.Router();

/**
 * @route POST /userAuthentication
 * @desc Authenticate a user using email and password.
 * @access Public
 * @body { email, password }
 * @returns { user, token } (user object without sensitive fields and a JWT token)
 * @errors 401 if credentials are invalid or error occurs.
 */
authRoutes.post('/userAuthentication', async (req: Request, res: Response) => {
  try {
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);

    if(req.body.email!== undefined && req.body.email !== "" && req.body.password!== undefined && req.body.password !== ""){

      const user = await findUserByEmail(req.body.email);
      const passwordMatch = user ? await bcrypt.compare(req.body.password, user.password) : false;    

      if(user != null && user != undefined && passwordMatch){        
        const [tokenID] =  await Promise.all([
          generateAccessToken({ username: req.body.email }),
          insertAuditLog({
            id: uuidv4(),
            user_id: user.user_id,
            event_type: 'User Authentication',
            event_status: 'Success',
            ip_address: req.ip,
            user_agent: req.headers['user-agent'] || '',
            metadata: JSON.stringify({ email: req.body.email }),
            created_at: new Date()
          })
        ]);
        
        // Remove sensitive fields before returning
        const safeUser = { ...user };
        delete safeUser.password;
        delete safeUser.created_at;
        delete safeUser.updated_at;
        res.status(200).json({ user: safeUser, token: tokenID });
      }
      else{
        res.status(401).json({ error: req.i18n.t('InvalidCredentials', {ns: 'errors'}) });
      }
    }
    else{
      res.status(401).json({ error: req.i18n.t('InvalidCredentials', {ns: 'errors'}) });
    }
  }
  catch (error) {
    insertAuditLog({
      id: uuidv4(),
      user_id: "",
      event_type: 'User Authentication',
      event_status: 'Failure',
      ip_address: req.ip,
      user_agent: req.headers['user-agent'] || '',
      metadata: JSON.stringify({ email: req.body.email }),
      created_at: new Date()
    });
    res.status(401).json({ error: req.i18n.t('UserAuthenticationFailed', {ns: 'errors'}) + error });
  } 
});

/**
 * @route POST /api/auth/google
 * @desc Authenticate a user using a Google ID token.
 * @access Public
 * @body { token } (Google ID token)
 * @returns { user } (Google user payload)
 * @errors 401 if token is invalid or error occurs.
 */
authRoutes.post("/api/auth/google", async (req, res) => {
  const { token } = req.body;
  const client = new OAuth2Client("659603990811-n40oaevjj0dsvoqrhgm8h9p2eu5ov7s5.apps.googleusercontent.com"/*process.env.GOOGLE_CLIENT_ID*/);
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: "659603990811-n40oaevjj0dsvoqrhgm8h9p2eu5ov7s5.apps.googleusercontent.com",//process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    res.json({ user: payload });
  } catch (err) {
    res.status(401).json({ error: req.i18n.t('UserAuthenticationFailed', {ns: 'errors'}) });
  }
});

/**
 * @route POST /api/auth/apple
 * @desc Authenticate a user using an Apple ID authorization code.
 * @access Public
 * @body { code } (Apple authorization code)
 * @returns { user, tokens } (Apple user info and tokens)
 * @errors 400 if code is invalid or error occurs.
 */
authRoutes.post('/api/auth/apple', async (req, res) => {
  try {
    const { code } = req.body;

    const tokenResponse = await appleSignin.getAuthorizationToken(code, {
      clientID: process.env.APPLE_CLIENT_ID || '',
      redirectUri: process.env.APPLE_REDIRECT_URI || '',
      clientSecret: process.env.APPLE_CLIENT_SECRET || ''
    });

    // Verify and decode ID token
    const user = await appleSignin.verifyIdToken(tokenResponse.id_token, {
      audience: process.env.APPLE_CLIENT_ID
    });

    res.json({ user, tokens: tokenResponse });
  } catch (err) {
    const errorMessage = typeof err === 'object' && err !== null && 'message' in err ? (err as { message: string }).message : String(err);
    res.status(400).json({ error: errorMessage });
  }
});



export default authRoutes;

