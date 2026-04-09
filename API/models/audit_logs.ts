
import { DataTypes, Model, Optional } from 'sequelize';
import { getSequelizeInstance } from '../config/database';

export interface AuditLogsAttributes {
  id: string;
  user_id?: string;
  event_type: string;
  event_status: string;
  ip_address?: string;
  user_agent?: string;
  metadata: string;
  created_at?: Date;
}

export interface AuditLogsCreationAttributes extends Optional<AuditLogsAttributes, 'user_id' | 'ip_address' | 'user_agent' | 'created_at'> {}

class AuditLogs extends Model<AuditLogsAttributes, AuditLogsCreationAttributes> implements AuditLogsAttributes {
  public id!: string;
  public user_id?: string;
  public event_type!: string;
  public event_status!: string;
  public ip_address?: string;
  public user_agent?: string;
  public metadata!: string;
  public created_at?: Date;
}

export async function getAuditLogsModel() {
  const sequelize = await getSequelizeInstance(); 

  AuditLogs.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: true
      },
      event_type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      event_status: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      ip_address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      user_agent: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      metadata: {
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
      tableName: 'audit_logs',
      modelName: 'audit_logs',
      timestamps: false,
    }
  );
  return AuditLogs;
}