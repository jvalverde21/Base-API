import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface DistritosAttributes {
  id_distrito: string;
  nombre_distrito: string;
  id_canton: string;
 }

 export interface DistritosCreationAttributes extends Optional<DistritosAttributes, 'id_distrito'> {}

class Distritos extends Model<DistritosAttributes, DistritosCreationAttributes> implements DistritosAttributes {
  public id_distrito!: string;
  public nombre_distrito!: string;
  public id_canton!: string;
}

export async function getDistritosModel() {
  const sequelize = await getSequelizeInstance();

  Distritos.init(
    {
      id_distrito: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true
      },
      nombre_distrito: {
        type: DataTypes.STRING,
        allowNull: false,
      },
     id_canton: {
        type: DataTypes.INTEGER,
        allowNull: false,
     }
    },
    {
       sequelize,
       tableName: 'distritos',
       modelName: 'distritos',
       timestamps: false,
    });

  return Distritos;
}
