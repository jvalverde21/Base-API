
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface UserPlansAttributes {
  user_id: string;
  plan_id: string;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface UserPlansCreationAttributes extends Optional<UserPlansAttributes, 'user_id' | 'plan_id' | 'created_at' | 'updated_at'> {}

class UserPlans extends Model<UserPlansAttributes, UserPlansCreationAttributes> implements UserPlansAttributes {
  public user_id!: string;
  public plan_id!: string;
  public status!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getUserPlansModel() {
  const sequelize = await getSequelizeInstance(); 

  UserPlans.init(
    {
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      plan_id: {
        type: DataTypes.STRING,
        allowNull: false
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
      tableName: 'user_plans',
      modelName: 'user_plans',
      timestamps: false,
    }
  );
  return UserPlans;
}