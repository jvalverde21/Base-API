
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface InstructorsAttributes {
  instructor_id: string;
  center_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  notes?: string;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface InstructorsCreationAttributes extends Optional<InstructorsAttributes, 'instructor_id' | 'email' | 'phone' | 'notes' | 'created_at' | 'updated_at'> {}

class Instructors extends Model<InstructorsAttributes, InstructorsCreationAttributes> implements InstructorsAttributes {
  public instructor_id!: string;
  public center_id!: string;
  public first_name!: string;
  public last_name!: string;
  public email?: string;
  public phone?: string;
  public notes?: string;
  public status!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getInstructorsModel() {
  const sequelize = await getSequelizeInstance(); 

  Instructors.init(
    {
      instructor_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      center_id: {
        type: DataTypes.STRING,
        allowNull: false
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      notes: {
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
      tableName: 'instructors',
      modelName: 'instructors',
      timestamps: false,
    }
  );
  return Instructors;
}