import { Sequelize } from 'sequelize';
import { getSecret } from '../utilities/awsSecretsManager';

/*
const sequelize = new Sequelize('postgres', 'postgres', 'postgress', {
  host: 'localhost',
  dialect: 'postgres',
  port: 5432,
  dialectOptions: {
    ssl: false
  }
});

console.log('Database connection established successfully');

export default sequelize;
*/
const AWS_DATABASE_CONNECTION = process.env.rds_db_secret;
let sequelize: Sequelize | null = null;
let dbSecrets: any = null;
 
async function getDbSecrets() {
  if (!dbSecrets) {
    dbSecrets = await getSecret(AWS_DATABASE_CONNECTION as string);
  }
  return dbSecrets;
}
 
export async function getSequelizeInstance(): Promise<Sequelize> {
  if (sequelize) {
    return sequelize;
  }
  
  const secrets = await getDbSecrets();
  
  let database_name,db_username,database_pwd,db_host;
  
  if (!secrets) {
    database_name = process.env.DB_NAME;
    db_username = process.env.DB_USER;
    database_pwd = process.env.DB_PASSWORD;
    db_host = process.env.DB_SERVER;
   //throw new Error(`Failed to retrieve database connection secrets from AWS Secrets Manager for ${AWS_DATABASE_CONNECTION}`);
  }
  else {
    database_name = secrets.database;
    db_username = secrets.username;
    database_pwd = secrets.password;
    db_host = secrets.host;
  }

  let DATABASE: string, USER: string, PASSWORD: string, SERVER: string;
  try {
    DATABASE = database_name;
    USER = db_username;
    PASSWORD = database_pwd;
    SERVER = db_host;
  } catch (error) {
    throw new Error(`Database connection secrets are missing required fields: ${error instanceof Error ? error.message : String(error)}`);
  }

  // const SERVER = process.env.DB_SERVER;
  // if (!SERVER) {
  //   throw new Error('Environment variable DB_SERVER is not set.');
  // }
  // const USER = process.env.DB_USER;
  // if (!USER) {
  //   throw new Error('Environment variable DB_USER is not set.');
  // }
  // const PASSWORD = process.env.DB_PASSWORD;
  // if (!PASSWORD) {
  //   throw new Error('Environment variable DB_PASSWORD is not set.');
  // }
  // const DATABASE = process.env.DB_NAME;
  // if (!DATABASE) {
  //   throw new Error('Environment variable DB_NAME is not set.');
  // }
  sequelize = new Sequelize(DATABASE, USER, PASSWORD, {
    host: SERVER,
    dialect: 'postgres',
    logging: false,
    port: 5432,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    define: {
      freezeTableName: true,
      timestamps: false
    },
    pool: {
      max: 1,
      min: 0,
      acquire: 20000, // Increased to 20 seconds for Lambda
      idle: 10000
    }
  });
  await sequelize.authenticate();
  console.log('Database connection established successfully');
  return sequelize;
}
 
export async function warmupSequelizeConnection() {
  await getDbSecrets();
  await getSequelizeInstance();
  try {
    console.log('Warm-up: Sequelize DB connection established.');
  } catch (err) {
    console.error('Warm-up: Sequelize DB connection failed:', err);
  }
}