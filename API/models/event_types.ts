
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface EventTypesAttributes {
  id: string;
  event_type: string;
  description?: string;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventTypesCreationAttributes extends Optional<EventTypesAttributes, 'id' | 'description' | 'created_at' | 'updated_at'> {}

class EventTypes extends Model<EventTypesAttributes, EventTypesCreationAttributes> implements EventTypesAttributes {
  public id!: string;
  public event_type!: string;
  public description?: string;
  public status!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getEventTypesModel() {
  const sequelize = await getSequelizeInstance(); 

  EventTypes.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      event_type: {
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
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: true,
      }
    },
    {
      sequelize,
      tableName: 'event_types',
      modelName: 'event_types',
      timestamps: false,
    }
  );
  return EventTypes;
}