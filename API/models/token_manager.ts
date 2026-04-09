
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';
import { uuid } from 'aws-sdk/clients/customerprofiles';
import { bool } from 'aws-sdk/clients/signer';

export interface TokenManagerAttributes {
  token: string;
  user_id: uuid;
  used: boolean;
  created_at: Date;
  expires_in: string;
}

export interface TokenManagerCreationAttributes extends Optional<TokenManagerAttributes, 'created_at' | 'expires_in'> {}

class TokenManager extends Model<TokenManagerAttributes, TokenManagerCreationAttributes> implements TokenManagerAttributes {
  public token!: string;
  public user_id!: uuid;
  public used!: boolean;
  public created_at!: Date;
  public expires_in!: string;
}

export async function getTokenManagerModel() {
  const sequelize = await getSequelizeInstance(); 

  TokenManager.init(
    {
      token: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      user_id: {
        type: DataTypes.STRING,
        allowNull: false
      },
      used: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      expires_in: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      }
    },
    {
      sequelize,
      tableName: 'token_manager',
      modelName: 'token_manager',
      timestamps: false,
    }
  );
  return TokenManager;
}