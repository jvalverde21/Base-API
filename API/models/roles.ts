
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface RolesAttributes {
  role_id: string;
  role_name: string;
  description?: string;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface RolesCreationAttributes extends Optional<RolesAttributes, 'role_id' | 'description' | 'created_at' | 'updated_at'> {}

class Roles extends Model<RolesAttributes, RolesCreationAttributes> implements RolesAttributes {
  public role_id!: string;
  public role_name!: string;
  public description?: string;
  public status!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getRolesModel() {
  const sequelize = await getSequelizeInstance(); 

  Roles.init(
    {
      role_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      role_name: {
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
      tableName: 'roles',
      modelName: 'roles',
      timestamps: false,
    }
  );
  return Roles;
}