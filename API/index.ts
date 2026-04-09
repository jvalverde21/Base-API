import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import userRoutes from './routes/userRoutes';
import i18next from 'i18next';
import Backend from 'i18next-fs-backend';
import passport from 'passport';
import session from 'express-session';
import path from 'path';
import cors from 'cors';
import i18nextMiddleware from 'i18next-http-middleware';
import authRoutes from './routes/authRoutes';
import locationRoutes from './routes/locationRoutes';
import twofaRoutes from './routes/twofaRoutes';
import notificationRoutes from './routes/notificationRoutes';
import pictureRoutes from './routes/pictureRoutes';
import eventRoutes from './routes/eventRoutes';

dotenv.config();

const app = express();
const port = process.env.PORT;

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'default_secret',
  resave: false,
  saveUninitialized: true
}));
app.use(passport.initialize());
//app.use(passport.session());
const corsOptions = {
    origin: '*',
    methods: ['POST', 'GET', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}
app.use(cors(corsOptions));
app.use(express.json({ limit: '20mb' }));
 
 
app.use(((req,_res, next) =>{
  next();
}))

i18next.use(Backend).init({
    fallbackLng: 'en',
    preload: ['en', 'es'],
    ns: ['email', 'errors', 'common', 'notifications', 'user'],
    defaultNS: 'common', // Set your default namespace
    backend: {
      loadPath: path.join(process.cwd(), 'language/{{lng}}/{{ns}}.json')
    }
  });

  passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser((id: any, done) => {
  // Replace with your user lookup logic
  done(null, { id });
});
app.use(i18nextMiddleware.handle(i18next));
app.use('/api', userRoutes);
app.use('/api', authRoutes);
app.use('/api', twofaRoutes);
app.use('/api', locationRoutes);
app.use('/api', notificationRoutes);
app.use('/api', pictureRoutes);
app.use('/api', eventRoutes);

app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({ message: 'Protected route accessed' });
});

export default app;

// Optionally, keep your local server for development:More actions
//if (process.env.NODE_ENV !== 'lambda') {
  (async () => {
    // const sequelize = await getSequelizeInstance();
    // await sequelize.sync({ force: false });
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })();
//}
