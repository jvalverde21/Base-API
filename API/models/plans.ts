
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface PlansAttributes {
  plan_id: string;
  plan_name: string;
  description?: string;
  duration: number; // Duration in months, hours, etc.
  duration_unit: string; // e.g., hours, months, years
  benefits?: string; // Description of benefits included in the plan
  price: number; // Price of the plan
  currency: string; // Currency code, e.g., USD, EUR
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface PlansCreationAttributes extends Optional<PlansAttributes, 'plan_id' | 'description' | 'created_at' | 'updated_at'> {}

class Plans extends Model<PlansAttributes, PlansCreationAttributes> implements PlansAttributes {
  public plan_id!: string;
  public plan_name!: string;
  public description?: string;
  public duration!: number;
  public duration_unit!: string;
  public benefits?: string;
  public price!: number;
  public currency!: string;
  public status!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getPlansModel() {
  const sequelize = await getSequelizeInstance(); 

  Plans.init(
    {
      plan_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      plan_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      description: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      duration_unit: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      benefits: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING,
        allowNull: false,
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
      tableName: 'plans',
      modelName: 'plans',
      timestamps: false,
    }
  );
  return Plans;
}