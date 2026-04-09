import express from 'express';
import { createUser, getUser, getAll, updateUser, findUserByEmail, updateUserByEmail } from '../services/user_Service';
import { verifyToken } from '../utilities/middleware';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { insertAuditLog } from '../services/audit_Logs_Service';

/**
 * User Routes
 *
 * This module provides endpoints for user management in the ACC API, including:
 * - Creating new users
 * - Retrieving user(s) by ID or all users
 * - Updating user information
 * - Activating users by email
 *
 * Endpoints:
 * - POST /users: Register a new user. Returns the created user (without password).
 * - GET /users/:id: Retrieve a user by ID. Requires JWT token.
 * - GET /users: Retrieve all users. Requires JWT token.
 * - PUT /users: Update user information by user ID. Requires JWT token.
 * - PUT /users/activateUser: Activate a user by email. Requires JWT token.
 *
 * Security:
 * - Passwords are hashed and never returned in responses.
 * - JWT tokens are required for all endpoints except user creation.
 * - Audit logs are created for user creation and activation events.
 * - Internationalization (i18n) is supported via the `accept-language` header.
 */

const userRoutes = express.Router();

/**
 * @route POST /users
 * @desc Register a new user with email, password, and optional profile information.
 * @access Public
 * @body { email, password, first_name, last_name, phone, date_of_birth }
 * @returns The created user object (without password).
 * @errors 400 if email or password is missing or user already exists.
 */

//Insert new user
userRoutes.post('/users', async (req, res) => {
  try {
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);
    
    if(req.body.email === undefined || req.body.email === "" || req.body.password=== undefined || req.body.password === ""){
      res.status(400).json({ error: req.i18n.t('EmailRequired', {ns: 'errors'}) + ' ' + req.i18n.t('PasswordRequired', {ns: 'errors'}) });
      return;
    }
    const [hashedPassword, existingUser] = await Promise.all([
      bcrypt.hash(req.body.password, 10),
      findUserByEmail(req.body.email)
    ]);
    if (existingUser && existingUser.length > 0) {
      res.status(400).json({ error: req.i18n.t('UserAlreadyExists', {ns: 'errors'}) });
      return;
    }

    let newUser = {
      user_id: uuidv4(),
      email: req.body.email,
      password: hashedPassword,
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      status: 1, // Pending activation by default
      phone: req.body.phone,
      date_of_birth: req.body.date_of_birth,
      signup_method: 0, // Assuming 0 for email/password signup
      twofa_enabled: false,
      created_at: new Date(),
      updated_at: new Date()
     };
  
    const [user] = await Promise.all([
      createUser(newUser),      
      insertAuditLog({
        id: uuidv4(),
        user_id: newUser.user_id,
        event_type: 'Create User',
        event_status: 'Success',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'] || '',
        metadata: JSON.stringify({ body: req.body }),
        created_at: new Date()
      })
    ]);
    // Remove sensitive fields before returning
    const safeUser = { ...user };
    delete safeUser.password;
    res.status(200).json(safeUser);        
  }
  catch (error) {
    insertAuditLog({
      id: uuidv4(),
      user_id: "",
      event_type: 'Create User',
      event_status: 'Failure',
      ip_address: req.ip,
      user_agent: req.headers['user-agent'] || '',
      metadata: JSON.stringify({ body: req.body }),
      created_at: new Date()
    });
    res.status(401).json({ error: req.i18n.t('CreateUserFailed', {ns: 'user'}) + error });
  } 
});

/**
 * @route GET /users/:id
 * @desc Retrieve a user by their unique user ID.
 * @access Protected (JWT required)
 * @param id User ID
 * @returns User object (without password).
 * @errors 401 if user not found or error occurs.
 */

//Get user by id
userRoutes.get('/users/:id', verifyToken(), async (req, res) => {
  try {
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);
    
    if(req.params.id !== undefined && req.params.id !== ""){     
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const user = await getUser(id);
      // Remove sensitive fields before returning
      const safeUser = { ...user };
      delete safeUser.password;
      res.json(safeUser);
    }
    else{
      res.status(401).json({ error: req.i18n.t('UserNotFound', {ns: 'errors'}) });
    }
  }
  catch (error) {
    res.status(401).json({ error: req.i18n.t('GetUserFailed', {ns: 'user'}) + error });
  } 
});

/**
 * @route GET /users
 * @desc Retrieve all users in the system.
 * @access Protected (JWT required)
 * @returns Array of user objects (without passwords).
 * @errors 400 if error occurs.
 */

//Get all users
userRoutes.get('/users', verifyToken(), async (req, res) => {
  try {
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);

    const user = await getAll();
    // Remove sensitive fields from all users
    const safeUsers = user.map((u: any) => {
      const { password, ...rest } = u;
      return rest;
    });
    res.json(safeUsers);
  } catch (error) {
    console.error('Error in /usersAll:', error);
    if (error instanceof Error) {
      res.status(400).json({ error: req.i18n.t('GetUserFailed', {ns: 'user'}) + error.message });
    } else {
      res.status(400).json({ error: req.i18n.t('GetUserFailed', {ns: 'user'}) + String(error) });
    }
  }
});

/**
 * @route PUT /users
 * @desc Update user information by user ID.
 * @access Protected (JWT required)
 * @body { user_id, ...fieldsToUpdate }
 * @returns Success message.
 * @errors 401 if user_id is missing or error occurs.
 */

//Update user by id
userRoutes.put('/users', verifyToken(), async (req, res) => {
  try {
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);

    if(req.body.user_id!== undefined && req.body.user_id !== ""){     
      const user = await updateUser(req.body);
      res.status(200).json({message: req.i18n.t('UserUpdated', {ns: 'user'})});
    }
    else{
      res.status(401).json({ error: req.i18n.t('UserNotFound', {ns: 'errors'}) });
    }
  }
  catch (error) {
    res.status(401).json({ error: req.i18n.t('UpdateUserFailed', {ns: 'user'}) + (error instanceof Error ? error.message : String(error)) });
  } 
});

/**
 * @route PUT /users/activateUser
 * @desc Activate a user account by email (sets status to active).
 * @access Protected (JWT required)
 * @body { email }
 * @returns Success message.
 * @errors 401 if email is missing or error occurs.
 */

//Update user by email
userRoutes.put('/users/activateUser', verifyToken(), async (req, res) => {
  try {
    const language = req.headers['accept-language'] || 'en';
    if(req.i18n) req.i18n.changeLanguage(language);

    if(req.body.email !== undefined && req.body.email !== ""){     
      await Promise.all([
        updateUserByEmail({ email: req.body.email, status: 2 }),
        insertAuditLog({
          id: uuidv4(),
          event_type: 'Activate User',
          event_status: 'Success',
          ip_address: req.ip,
          user_agent: req.headers['user-agent'] || '',
          metadata: JSON.stringify({ email: req.body.email }),
          created_at: new Date()
        })
      ]);
      res.status(200).json({ message: req.i18n.t('UserActivated', {ns: 'user'}) });
    }
    else{
      res.status(401).json({ error: req.i18n.t('EmailRequired', {ns: 'errors'}) });
    }
  }
  catch (error) {
    insertAuditLog({
      id: uuidv4(),
      user_id: "",
      event_type: 'Activate User',
      event_status: 'Failure',
      ip_address: req.ip,
      user_agent: req.headers['user-agent'] || '',
      metadata: JSON.stringify({ email: req.body.email, error: error instanceof Error ? error.message : String(error) }),
      created_at: new Date()
    });
    res.status(401).json({ error: req.i18n.t('ActivateUserFailed', {ns: 'user'}) + (error instanceof Error ? error.message : String(error)) });
  } 
});


export default userRoutes;