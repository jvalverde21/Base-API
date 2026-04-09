import express, { Request, Response } from 'express';
import { findUserByEmail, findUserToRecover, resetPassword } from '../services/user_Service';
import { generateAccessToken, verifyToken } from '../utilities/middleware';
import { insertAuditLog } from '../services/audit_Logs_Service';
import { v4 as uuidv4 } from 'uuid';
import { insertTokenManager } from '../services/token_Manager_Service';
import bcrypt from 'bcrypt';
import { sendWhatsApp } from '../utilities/whatsAppManager';
import { enqueueNotificationJob } from '../utilities/notificationQueueManager';

/**
 * Notification Routes
 *
 * This module provides endpoints for notification-related actions in the ACC API, including:
 * - Sending password reset links
 * - Validating password reset tokens
 * - Resetting user passwords
 * - Sending email confirmation links
 *
 * Endpoints:
 * - GET /forgotPassword/:email: Send a password reset link to the specified email address.
 * - GET /validateResetPassword/:language: Validate the password reset token. Requires a valid token.
 * - POST /resetPassword: Reset the user's password using a valid token. Requires a valid token.
 * - GET /confirmEmailAddress/:email: Send a confirmation email to verify the user's email address.
 *
 * Security:
 * - Password reset and confirmation actions require valid JWT tokens.
 * - Audit logs are created for all notification events.
 * - Internationalization (i18n) is supported via the `accept-language` header.
 */

const notificationRoutes = express.Router();

/**
 * @route GET /forgotPassword/:email
 * @desc Send a password reset link to the specified email address.
 * @access Public
 * @param {string} email - User's email address (URL param)
 * @returns { message } - Success message if email sent.
 * @errors 400 if email is missing, 404 if user not found, 401 on failure.
 */
notificationRoutes.get('/forgotPassword/:email', async (req: Request, res: Response) => {
  try {
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);
    let email = req.params.email;
    email = Array.isArray(email) ? email[0] : email;

    if(email === undefined || email === "" || !email){
      return res.status(400).json({ error: req.i18n.t('EmailRequired', {ns: 'errors'}) });
    }

    const [user, tokenID] = await Promise.all([
        findUserByEmail(email),
        generateAccessToken({ username: email }, '1h')
    ]);

    if(!user){
        return res.status(404).json({ error: req.i18n.t('UserNotFound', {ns: 'errors'}) });
    }

    const userName = user.first_name !== '' && user.first_name !== null ? user.first_name : user.email;
    const origin = req.headers.origin;
    const link = origin + "/confirm";
    const encodedEmail = encodeURIComponent(email);

    const resetLink = link +"?token=" + tokenID + "&email=" + encodedEmail + "&type=password-reset";
    const FAQLink = process.env.FAQLink;
    const ContactUsLink = process.env.ContactUsLink;
 
    const [htmlBody] = await Promise.all([
        "<div>TEST - FORGOT PASSWORD</div>",//passwordResetTemplate(resetLink, language, userName, email, FAQLink, ContactUsLink),
        insertTokenManager({ token: tokenID, user_id: user.user_id, used: false, created_at: new Date(), expires_in: '1h'})
    ]);
 
      await enqueueNotificationJob({
        type: 'send_email',
        emails: [email],
        subject: req.i18n.t('ForgotPasswordSubject', { ns: 'email' }),
        htmlBody,
        auditLog: {
          id: uuidv4(),
          user_id: user.user_id,
          ip_address: Array.isArray(req.headers['x-forwarded-for'])
            ? req.headers['x-forwarded-for'][0]
            : (req.headers['x-forwarded-for'] as string | undefined) || req.socket.remoteAddress,
          event_type: 'Forgot Password',
          event_status: 'success',
          user_agent: req.headers['user-agent'],
          created_at: new Date(),
          metadata: JSON.stringify({ email: email })
        }
      });

    res.status(200).json({ message: req.i18n.t('ForgotPasswordEmailSent', {ns: 'notifications'}) });
  }
  catch (error) {
    insertAuditLog({
      id: uuidv4(),
      event_type: 'Forgot Password',
      event_status: 'Failure',
      ip_address: req.ip,
      user_agent: req.headers['user-agent'] || '',
      metadata: JSON.stringify({ email: req.params.email }),
      created_at: new Date()
    });
    res.status(401).json({ error: req.i18n.t('ForgotPasswordFailed', {ns: 'errors'}) + error });
  } 
});

/**
 * @route GET /validateResetPassword/:language
 * @desc Validate the password reset token.
 * @access Protected (requires valid token)
 * @param {string} language - Language code for localization (URL param)
 * @returns { message } - Success message if token is valid.
 * @errors 500 if token validation fails.
 */
notificationRoutes.get('/validateResetPassword', verifyToken("link"), async (req: Request, res: Response) => {
 
  const language = req.headers['accept-language'] || 'en';
  if(req.i18n) req.i18n.changeLanguage(language);
 
  try{
    res.status(200).json({ message: req.i18n.t('ValidToken', { ns: 'common' }) });
    return;    
  }
  catch (error) {
      // Log the failed password reset attempt
      insertAuditLog({
        id: uuidv4(),
        ip_address: Array.isArray(req.headers['x-forwarded-for'])
          ? req.headers['x-forwarded-for'][0]
          : req.headers['x-forwarded-for'] || req.socket.remoteAddress,
        event_type: 'validate Reset Password',
        event_status: 'failed',
        user_agent: req.headers['user-agent'],
        metadata: JSON.stringify({ error: error instanceof Error ? error.message : String(error) })
      });
 
    res.status(500).json({ error: req.i18n.t('ErrorValidatingResetPassword', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    return;
  }
});
 
/**
 * @route POST /resetPassword
 * @desc Reset the user's password using a valid token.
 * @access Protected (requires valid token)
 * @body { email, password }
 * @returns { message, userId, email } - Success message and user info.
 * @errors 400 if email or password is missing, 500 if reset fails.
 */
notificationRoutes.post('/resetPassword', verifyToken("notifications"), async (req: Request, res: Response) => {
 
  const language = req.headers['accept-language'] || 'en';
  if(req.i18n) req.i18n.changeLanguage(language);
 
  try{
    const password = req.body.password as string;
    const email = req.body.email as string;
 
    if (!password  || !email) {
      return res.status(400).json({ error: req.i18n.t('ErrorPasswordAndEmailAreRequired', { ns: 'errors' }) });
    }
 
    const hashedPassword = await bcrypt.hash(password, 10);
    const [affectedCount, updatedUsers] = await resetPassword(email, hashedPassword);
 
    if(affectedCount !== 0)
    {
        const userId = updatedUsers && updatedUsers.length > 0 ? updatedUsers[0].user_id : null;
        const userName = updatedUsers[0].first_name !== '' && updatedUsers[0].first_name !== null ? updatedUsers[0].first_name : updatedUsers[0].email;
        const ContactUsLink = process.env.ContactUsLink;
        const htmlBody =  "<div>TEST - RESET PASSWORD</div>";//await confirmationPasswordResetTemplate(email, language, userName, ContactUsLink);
        await enqueueNotificationJob({
          type: 'send_email',
          emails: [email],
          subject: req.i18n.t('ResetPasswordSubject', { ns: 'email' }),
          htmlBody,
          auditLog: {
            ip_address: Array.isArray(req.headers['x-forwarded-for'])
              ? req.headers['x-forwarded-for'][0]
              : req.headers['x-forwarded-for'] || req.socket.remoteAddress,
            event_type: 'Password reset',
            event_status: 'success',
            user_agent: req.headers['user-agent'],
            user_id: userId,
            metadata: JSON.stringify({ email: email }),
            id: uuidv4(),
            created_at: new Date()
          }
        });
        
        return res.status(200).json({ message: req.i18n.t('PasswordResetSuccessfully', { ns: 'common' }), userId: userId, email: email });
    }
  }
  catch (error) {
      // Log the failed password reset attempt
      insertAuditLog({
        ip_address: Array.isArray(req.headers['x-forwarded-for'])
          ? req.headers['x-forwarded-for'][0]
          : req.headers['x-forwarded-for'] || req.socket.remoteAddress,
        event_type: 'Password reset',
        event_status: 'failed',
        user_agent: req.headers['user-agent'],
        metadata: JSON.stringify({ error: error }),
        id: uuidv4(),
        created_at: new Date()
      });
   
    res.status(500).json({ error: req.i18n.t('ErrorResettingPassword', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
    return;
  }
});

/**
 * @route GET /confirmEmailAddress/:email
 * @desc Send a confirmation email to verify the user's email address.
 * @access Public
 * @param {string} email - User's email address (URL param)
 * @returns { message, email } - Success message and email info.
 * @errors 400 if email is missing, 404 if user not found, 500 if confirmation fails.
 */
notificationRoutes.get('/confirmEmailAddress/:email', async (req: Request, res: Response) => {
 
  const language = req.headers['accept-language'] || 'en';
  if(req.i18n) req.i18n.changeLanguage(language);

  try {
 
    let email = req.params.email;
    email = Array.isArray(email) ? email[0] : email;

    if (!email) {
        // Log the failed authentication attempt
        insertAuditLog({
            ip_address: Array.isArray(req.headers['x-forwarded-for'])
                ? req.headers['x-forwarded-for'][0]
                : (req.headers['x-forwarded-for'] as string | undefined) || req.socket.remoteAddress,
            event_type: 'confirm Email Address',
            event_status: 'failed',
            user_agent: req.headers['user-agent'],
            metadata: JSON.stringify({ email: email, error: 'Email is required' }),
            id: uuidv4(),
            created_at: new Date()
        });
 
      res.status(400).json({ error: req.i18n.t('EmailRequired', { ns: 'errors' }) });
      return;
    }
   
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const [user, tokenID] = await Promise.all([
      findUserToRecover(email),
      generateAccessToken({ username: email }, '1h')
    ]);
 
    if (!user) {      
        // Log the failed authentication attempt
        insertAuditLog({
          ip_address: ipAddress as string,
          event_type: 'confirm Email Address',
          event_status: 'failed',
          user_agent: req.headers['user-agent'],
          metadata: JSON.stringify({ email: email, error: 'User not found' }),
          id: uuidv4(),
          created_at: new Date()
        });
 
        return res.status(404).json({ error: req.i18n.t('UserNotFound', { ns: 'errors' }) });
    }
      else {
        const userName = user.first_name !== '' && user.first_name !== null ? user.first_name : user.email;
        const origin = req.headers.origin;
        const link = origin + "/confirm";
        const encodedEmail = encodeURIComponent(email);
        const resetLink = link +"?token=" + tokenID + "&email=" + encodedEmail + "&type=confirm-email";
        const FAQLink = process.env.FAQLink;
        const ContactUsLink = process.env.ContactUsLink;

        const htmlBody =  "<div>TEST - CONFIRM EMAIL ADDRESS</div>";//await confirmationEmailAddressTemplate(resetLink, languageemailStr, userName, email, FAQLink, ContactUsLink);
         await Promise.all([
             enqueueNotificationJob({
               type: 'send_email',
               emails: [email],
               subject: req.i18n.t('ConfirmEmailSubject', { ns: 'email' }),
               htmlBody,
               auditLog: {
                 ip_address: ipAddress as string,
                 event_type: 'confirm Email Address',
                 event_status: 'success',
                 user_agent: req.headers['user-agent'],
                 user_id: user.user_id,
                 metadata: JSON.stringify({ email: email }),
                 id: uuidv4(),
                 created_at: new Date()
               }
             }),
             insertTokenManager({ token: tokenID, user_id: user.user_id, used: false, created_at: new Date(), expires_in: '1h'})
         ]);
     
      res.status(200).json({ message: req.i18n.t('ConfirmationEmailSent', { ns: 'notifications' }), email: email });    
      return;
    }
  } catch (error) {
      // Log the failed authentication attempt
      insertAuditLog({
        ip_address: Array.isArray(req.headers['x-forwarded-for'])
          ? req.headers['x-forwarded-for'][0]
          : (req.headers['x-forwarded-for'] as string | undefined) || req.socket.remoteAddress,
        event_type: 'confirm Email Address',
        event_status: 'failed',
        user_agent: req.headers['user-agent'],
        metadata: JSON.stringify({ email: req.params.email, error: error instanceof Error ? error.message : String(error) }),
        id: uuidv4(),
        created_at: new Date()
      });
 
    res.status(500).json({ error: req.i18n.t('ErrorConfirmingEmailAddress', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
  }
});

notificationRoutes.get('/sendwhatsapp', async (req: Request, res: Response) => {
 
  const language = req.headers['accept-language'] || 'en';
  if(req.i18n) req.i18n.changeLanguage(language);

  try {
    sendWhatsApp('+50688683808', 'Hello Testing WhatsApp!')
      .then(message => console.log('Message sent:', message.sid))
      .catch(err => console.error('WhatsApp error:', err));
    res.status(200).json({ message: 'WhatsApp message sent successfully' });
  } catch (error) {
      // Log the failed authentication attempt
      insertAuditLog({
        ip_address: Array.isArray(req.headers['x-forwarded-for'])
          ? req.headers['x-forwarded-for'][0]
          : (req.headers['x-forwarded-for'] as string | undefined) || req.socket.remoteAddress,
        event_type: 'send WhatsApp message',
        event_status: 'failed',
        user_agent: req.headers['user-agent'],
        metadata: JSON.stringify({ phone: '+50688683808', error: error instanceof Error ? error.message : String(error) }),
        id: uuidv4(),
        created_at: new Date()
      });
 
    res.status(500).json({ error: req.i18n.t('ErrorSendingWhatsAppMessage', { ns: 'errors' }) + (error instanceof Error ? error.message : String(error)) });
  }
});

export default notificationRoutes;


