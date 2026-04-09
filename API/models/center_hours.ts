
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';
import { Time } from 'aws-sdk/clients/ivsrealtime';

export interface CenterHoursAttributes {
  id: string;
  center_id: string;
  day_of_week: string;
  open_time: number;
  close_time: Time;
  is_closed: Time;
  notes: number;
  created_at: Date;
  updated_at: Date;
}

export interface CenterHoursCreationAttributes extends Optional<CenterHoursAttributes, 'id' | 'created_at' | 'updated_at'> {}

class CenterHours extends Model<CenterHoursAttributes, CenterHoursCreationAttributes> implements CenterHoursAttributes {
  public id!: string;
  public center_id!: string;
  public day_of_week!: string;
  public open_time!: number;
  public close_time!: Time;
  public is_closed!: Time;
  public notes!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getCenterHoursModel() {
  const sequelize = await getSequelizeInstance(); 

  CenterHours.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      center_id: {
        type: DataTypes.STRING,
        allowNull: false
      },
      day_of_week: {
        type: DataTypes.STRING,
        allowNull: false
      },
      open_time: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      close_time: {
        type: DataTypes.TIME,
        allowNull: false
      },
      is_closed: {
        type: DataTypes.BOOLEAN,
        allowNull: false
      },
      notes: {
        type: DataTypes.STRING,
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
      }
    },
    {
      sequelize,
      tableName: 'center_hours',
      modelName: 'center_hours',
      timestamps: false,
    }
  );
  return CenterHours;
}