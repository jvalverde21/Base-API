import AWS from 'aws-sdk';

export interface NotificationAuditLogPayload {
  id: string;
  created_at: Date | string;
  event_type: string;
  event_status: string;
  ip_address?: string | null;
  user_agent?: string | null;
  user_id?: string | number | null;
  metadata: string;
}

export interface SendEmailNotificationJob {
  type: 'send_email';
  emails: string[];
  subject: string;
  htmlBody: string;
  auditLog?: NotificationAuditLogPayload;
}

export type NotificationJob = SendEmailNotificationJob;

const sqs = new AWS.SQS();

export async function enqueueNotificationJob(job: NotificationJob): Promise<void> {
  const queueUrl = process.env.NOTIFICATIONS_QUEUE_URL;

  if (!queueUrl) {
    throw new Error('NOTIFICATIONS_QUEUE_URL is not configured');
  }
  console.log(`Enqueuing notification job: ${JSON.stringify(job)}`);

  await sqs.sendMessage({
    QueueUrl: queueUrl,
    MessageBody: JSON.stringify(job)
  }).promise();
}
