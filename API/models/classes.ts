
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';
import { Time } from 'aws-sdk/clients/ivsrealtime';

export interface ClassesAttributes {
  class_id: string;
  center_id: string;
  class_name: string;
  description?: string;
  status: number;
  start_time: Time;
  end_time: Time;
  capacity: number;
  notes?: string;
  instructor_id: string;
  created_at: Date;
  updated_at: Date;
}

export interface ClassesCreationAttributes extends Optional<ClassesAttributes, 'description' | 'created_at' | 'updated_at'> {}

class Classes extends Model<ClassesAttributes, ClassesCreationAttributes> implements ClassesAttributes {
  public class_id!: string;
  public center_id!: string;
  public class_name!: string;
  public description?: string;
  public status!: number;
  public start_time!: Time;
  public end_time!: Time;
  public capacity!: number;
  public notes?: string;
  public instructor_id!: string;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getClassesModel() {
  const sequelize = await getSequelizeInstance(); 

  Classes.init(
    {
      class_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      class_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      center_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      start_time: {
        type: DataTypes.TIME,
        allowNull: false
      },
      end_time: {
        type: DataTypes.TIME,
        allowNull: false
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      notes: {
        type: DataTypes.STRING,
        allowNull: true
      },
      instructor_id: {
        type: DataTypes.UUID,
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
      tableName: 'classes',
      modelName: 'classes',
      timestamps: false,
    }
  );
  return Classes;
}