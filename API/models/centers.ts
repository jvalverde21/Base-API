
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface CentersAttributes {
  center_id: string;
  center_name: string;
  description?: string;
  address: string;
  id_distrito: number;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface CentersCreationAttributes extends Optional<CentersAttributes, 'center_id' | 'description' | 'created_at' | 'updated_at'> {}

class Centers extends Model<CentersAttributes, CentersCreationAttributes> implements CentersAttributes {
  public center_id!: string;
  public center_name!: string;
  public description?: string;
  public address!: string;
  public id_distrito!: number;
  public status!: number;
  public created_at!: Date;
  public updated_at!: Date;
}

export async function getCentersModel() {
  const sequelize = await getSequelizeInstance(); 

  Centers.init(
    {
      center_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      center_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      description: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      id_distrito: {
        type: DataTypes.INTEGER,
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
      tableName: 'centers',
      modelName: 'centers',
      timestamps: false,
    }
  );
  return Centers;
}