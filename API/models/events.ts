
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface EventsAttributes {
  event_id: string;
  event_name: string;
  description?: string;
  status: number;
  date: Date;
  start_time: string;
  end_time: string;
  location: string;
  maximum_capacity: number;
  created_at: Date;
  created_by: string;
  updated_at: Date;
  updated_by: string;
  id_distrito: number;
  event_type_id: string;
  price: number;
  currency: string;
  whats_included?: string;
  whats_bring?: string;
  cancel_policy?: string;
}

export interface EventsCreationAttributes extends Optional<EventsAttributes, 'event_id' | 'description' | 'created_at' | 'updated_at'> {}

class Events extends Model<EventsAttributes, EventsCreationAttributes> implements EventsAttributes {
  public event_id!: string;
  public event_name!: string;
  public description?: string;
  public status!: number;
  public date!: Date;
  public start_time!: string;
  public end_time!: string;
  public location!: string;
  public maximum_capacity!: number;
  public created_at!: Date;
  public id_distrito!: number;
  public created_by!: string;
  public updated_at!: Date;
  public updated_by!: string;
  public event_type_id!: string;
  public price!: number;
  public currency!: string;
  public whats_included?: string;
  public whats_bring?: string;
  public cancel_policy?: string;
}

export async function getEventsModel() {
  const sequelize = await getSequelizeInstance(); 

  Events.init(
    {
      event_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      event_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      description: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isIn: [[0, 1]], // 0 for inactive, 1 for active
        },
      },
      date: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      start_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },
      end_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },
      location: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      maximum_capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      created_by: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      updated_by: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      id_distrito: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      event_type_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      price: {
        type: DataTypes.DOUBLE,
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      whats_included: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      whats_bring: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      cancel_policy: {
        type: DataTypes.STRING,
        allowNull: true,
      }

    },
    {
      sequelize,
      tableName: 'events',
      modelName: 'events',
      timestamps: false,
    }
  );
  return Events;
}