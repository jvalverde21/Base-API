
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface UserEventsAttributes {
  user_id: string;
  event_id: string;
  registered_at: Date;
  status: number;
  updated_at?: Date;
  verified?: boolean;
  verified_at?: Date;  
}

export interface UserEventsCreationAttributes extends Optional<UserEventsAttributes, 'updated_at' | 'verified' | 'verified_at'> {}

class UserEvents extends Model<UserEventsAttributes, UserEventsCreationAttributes> implements UserEventsAttributes {
  public user_id!: string;
  public event_id!: string;
  public registered_at!: Date;
  public status!: number;
  public updated_at?: Date;
  public verified?: boolean;
  public verified_at?: Date;
}

export async function getUserEventsModel() {
  const sequelize = await getSequelizeInstance(); 

  UserEvents.init(
    {
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
      },
      event_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      registered_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      status: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isIn: [[0, 1]], // 0 for inactive, 1 for active
        },
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      verified: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      }
    },
    {
      sequelize,
      tableName: 'user_events',
      modelName: 'user_events',
      timestamps: false,
    }
  );
  return UserEvents;
}