import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface ProvinciasAttributes {
  id_provincia: string;
  nombre_provincia: string;
 }

 export interface ProvinciasCreationAttributes extends Optional<ProvinciasAttributes, 'id_provincia'> {}

class Provincias extends Model<ProvinciasAttributes, ProvinciasCreationAttributes> implements ProvinciasAttributes {
  public id_provincia!: string;
  public nombre_provincia!: string;
}

export async function getProvinciasModel() {
  const sequelize = await getSequelizeInstance();

  Provincias.init(
    {
      id_provincia: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true
      },
      nombre_provincia: {
        type: DataTypes.STRING,
        allowNull: false,
      }
    },
    {
       sequelize,
       tableName: 'provincias',
       modelName: 'provincias',
       timestamps: false,
    });

  return Provincias;
}

