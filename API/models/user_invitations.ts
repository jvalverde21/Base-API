
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface UserInvitationsAttributes {
  invitation_id: string;
  user_id: string;
  invitation_date: Date;
  email_invited: string;
}

export interface UserInvitationsCreationAttributes extends Optional<UserInvitationsAttributes, 'email_invited'> {}

class UserInvitations extends Model<UserInvitationsAttributes, UserInvitationsCreationAttributes> implements UserInvitationsAttributes {
  public invitation_id!: string;
  public user_id!: string;
  public invitation_date!: Date;
  public email_invited!: string;
}

export async function getUserInvitationsModel() {
  const sequelize = await getSequelizeInstance(); 

  UserInvitations.init(
    {
      invitation_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
      },
      invitation_date: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      email_invited: {
        type: DataTypes.STRING,
        allowNull: true,
      }
    },
    {
      sequelize,
      tableName: 'user_invitations',
      modelName: 'user_invitations',
      timestamps: false,
    }
  );
  return UserInvitations;
}