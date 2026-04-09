
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface UsersAttributes {
  user_id: string;
  email: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  status?: number;
  phone: string;
  date_of_birth: Date;
  created_at?: Date;
  updated_at: Date;
  role_id?: string;
  signup_method?: number;
  twofa_enabled?: boolean;
}

export interface UsersCreationAttributes extends Optional<UsersAttributes, 'password' | 'first_name' | 'last_name' | 'date_of_birth' | 'updated_at'> {}

class Users extends Model<UsersAttributes, UsersCreationAttributes> implements UsersAttributes {
  public user_id!: string;
  public email!: string;
  public password?: string;
  public first_name?: string;
  public last_name?: string;
  public status!: number;
  public phone!: string;
  public date_of_birth!: Date;
  public created_at?: Date;
  public updated_at!: Date;
  public role_id?: string;
  public signup_method?: number;
  public twofa_enabled?: boolean;
}

export async function getUsersModel() {
  const sequelize = await getSequelizeInstance(); 

  Users.init(
    {
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isIn: [[0, 1, 2]], // 0 for inactive, 1 for pending activation, 2 for active
        },
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true
      },
      date_of_birth: {
        type: DataTypes.DATE,
        allowNull: true
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW
      },
      role_id: {
        type: DataTypes.UUID,
        allowNull: true
      },
      signup_method: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isIn: [[0, 1, 2]], // 0 email Auth, 1 Google Auth, 2 for Apple Auth
        },
      },
      twofa_enabled: {
        type: DataTypes.BOOLEAN,
        allowNull: true
      }
    },
    {
      sequelize,
      tableName: 'users',
      modelName: 'users',
      timestamps: false,
    }
  );
  return Users;
}