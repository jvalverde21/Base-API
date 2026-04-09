import AWS from 'aws-sdk';
import { getSecret } from './awsSecretsManager';
 
// Configure AWS SNS (make sure your AWS credentials are set in environment)
const sns = new AWS.SNS();
 
export class SnsManager {
 
  static async sendSNS(phoneNumber: string, message: string): Promise<string> {
    console.log('Sending SNS to:', phoneNumber, 'with message:', message);
 
    const secret = "none";
 
    let params: any;
 
    if(!secret || !secret || secret === 'none') {
      params = {
        Message: message,
        PhoneNumber: phoneNumber
      };
    }
    else {
      // Send the token via SNS
      params = {
        Message: message,
        PhoneNumber: phoneNumber,
        MessageAttributes: {
          'AWS.MM.SMS.OriginationNumber': {
            DataType: 'String',
            StringValue: secret // origin Phone Number
          }
        }
      };
    }
    const result = await new Promise<any>((resolve, reject) => {
      sns.publish(params, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log('SNS send message result :', result);
    return result.MessageId || 'Message sent';
  }
}
 