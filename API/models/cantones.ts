import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface CantonesAttributes {
  id_canton: string;
  nombre_canton: string;
  id_provincia: string;
 }

 export interface CantonesCreationAttributes extends Optional<CantonesAttributes, 'id_canton'> {}

class Cantones extends Model<CantonesAttributes, CantonesCreationAttributes> implements CantonesAttributes {
  public id_canton!: string;
  public nombre_canton!: string;
  public id_provincia!: string;
}

export async function getCantonesModel() {
  const sequelize = await getSequelizeInstance();

  Cantones.init(
    {
      id_canton: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true
      },
      nombre_canton: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      id_provincia: {
        type: DataTypes.INTEGER,
        allowNull: false,
      }
    },
    {
       sequelize,
       tableName: 'cantones',
       modelName: 'cantones',
       timestamps: false,
    });

  return Cantones;
}
