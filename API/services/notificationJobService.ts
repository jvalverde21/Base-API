import { insertAuditLog } from './audit_Logs_Service';
import { sendEmail } from '../utilities/emailManager';
import { NotificationJob } from '../utilities/notificationQueueManager';

export async function processNotificationJob(job: NotificationJob): Promise<void> {
  switch (job.type) {
    case 'send_email':
      await sendEmail(job.emails, job.subject, job.htmlBody);
      console.log(`Processing Email SQS to: ${job.emails.join(', ')}, subject: ${job.subject}`);
      if (job.auditLog) {
        await insertAuditLog({
          ...job.auditLog,
          user_id: job.auditLog.user_id != null ? String(job.auditLog.user_id) : undefined,
          ip_address: job.auditLog.ip_address ?? undefined,
          user_agent: job.auditLog.user_agent ?? undefined,
          created_at: new Date(job.auditLog.created_at)
        });
      }

      return;
    default:
      throw new Error(`Unsupported notification job type: ${(job as { type?: string }).type ?? 'unknown'}`);
  }
}

export async function processNotificationQueueEvent(event: any): Promise<void> {
  const records = Array.isArray(event?.Records) ? event.Records : [];

  for (const record of records) {
    const job = JSON.parse(record.body) as NotificationJob;
    await processNotificationJob(job);
  }
}
