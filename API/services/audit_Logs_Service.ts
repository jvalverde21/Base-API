import { AuditLogsCreationAttributes, getAuditLogsModel } from "../models/audit_logs";

/**
 * Creates a new audit log record.
 * @param {AuditLogsCreationAttributes} auditLogData - The data for the new audit log.
 * @returns {Promise<AuditLogs>} The created audit log.
 */
export const insertAuditLog = async (auditLogData: AuditLogsCreationAttributes): Promise<any> => {
  const model = await getAuditLogsModel();
  const result = await model.create(auditLogData);
  return result ? result.get({ plain: true }) : null;
};
 