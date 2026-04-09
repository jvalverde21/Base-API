import AWS from 'aws-sdk';
import { getSecret } from './awsSecretsManager';
const ses = new AWS.SES();
 
/**
 * Email Manager Utility
 *
 * Provides functionality to send emails using AWS SES.
 *
 * Functions:
 * - sendEmail: Sends an email to one or more recipients using AWS SES.
 *
 */
export async function sendEmail(emails: string[], subject: string, htmlBody: string): Promise<void> {
   
    const emailSource = process.env.AWS_EMAIL_SOURCE;
 
    // Set sender name by default if available
    let source = emailSource;
    source = `ACC <${emailSource}>`;
   
    const params = {
        Destination: {
            ToAddresses: emails
        },
        Message: {
            Body: {
                Html: {
                    Data: htmlBody
                }
            },
            Subject: { Data: subject }
        },
        Source: source
    };
    try{
        console.log('Sending email to:', emails, 'with subject:', subject, 'from source:', params.Source);
        const result = await new Promise((resolve, reject) => {
            ses.sendEmail(params, (err, data) => {
                if (err) reject(err);
                else resolve(data);
            });
        });
        //console.log('Email sent successfully:', result);
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
}
