import serverlessExpress from '@vendia/serverless-express';
import app from '../index';
import { processNotificationQueueEvent } from '../services/notificationJobService';

function isSqsEvent(event: any): boolean {
  return Array.isArray(event?.Records) && event.Records.length > 0 &&
    event.Records.every((record: any) => record?.eventSource === 'aws:sqs' || record?.EventSource === 'aws:sqs');
}

export const handler = async (event: any, context: any) => {
  if (isSqsEvent(event)) {
    await processNotificationQueueEvent(event);
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Notification queue processed successfully' })
    };
  }

  const expressHandler = serverlessExpress({ app });
  return expressHandler(event, context);
};
