import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import AWS from 'aws-sdk';
import crypto from 'crypto';
import i18next from 'i18next';
 

// Configure AWS SNS with credentials and region
const sns = new AWS.SNS(
  {
  //accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  //secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
 }
);

const snsClient = new SNSClient({
  region: process.env.AWS_REGION
});

// In-memory store for tokens (for production, use a persistent store like Redis or DynamoDB)
const tokenStore: { [key: string]: { token: string; expiresAt: number } } = {};
 
export class SnsTokenManager {
  /**
   * Sends a token via AWS SNS to the given phone number.
   * @param phoneNumber The recipient's phone number in E.164 format (e.g., +1234567890)
   * @param ttlSeconds Token time-to-live in seconds (default: 300)
   * @returns The token sent
   */
  static async sendToken(language: string, phoneNumber: string, ttlSeconds: number = 300): Promise<string> {
    // Generate a 6-digit token
    const token = crypto.randomInt(100000, 999999).toString();
    console.log(`Generated token ${token} for phone number ${phoneNumber} with TTL of ${ttlSeconds} seconds`);
    // Store the token with expiration
    tokenStore[phoneNumber] = {
      token,
      expiresAt: Date.now() + ttlSeconds * 1000,
    };
 
    const secret = "none";//process.env.SNS_CONFIGURATION_SECRET_NAME;
    //const [secret] = await Promise.all([
      //getSecret(secretName as string),
      i18next.changeLanguage(language);
    //]);
 
    let params : any;
 
    //if(!secret || !secret || secret === 'none') {
      params = {
        Message: i18next.t('VerificationCode', { token }),
        PhoneNumber: phoneNumber
      };
    // }
    // else {
    //   // Send the token via SNS
    //   params = {
    //     Message: i18next.t('VerificationCode', { token }),
    //     PhoneNumber: phoneNumber,
    //     MessageAttributes: {
    //       'AWS.MM.SMS.OriginationNumber': {
    //         DataType: 'String',
    //         StringValue: secret // origin Phone Number
    //       }
    //     }
    //   };
    // }
 
    try {
      // console.log(`Sending SMS to ${phoneNumber} with token ${token}`);
      console.log('Params ', params);
      
      let err;

      const result = await snsClient.send(new PublishCommand(params));
      
      // await new Promise((resolve, reject) => {
      //   sns.publish(params, (err, data) => {
      //     if (err) {
      //       console.error('SNS publish error:', err); // Log the error
      //       reject(err);
      //     } else {
      //       resolve(data);
      //     }
      //   });
      // });

      console.log('SMS sent successfully:', result);
      // console.log('Test - Debug: Simulating SMS send with params:', params);
    } catch (error) {
      console.error('Error sending SMS via SNS:', error);
      throw new Error(i18next.t('SnsSendError', {ns: 'errors'}) + (error instanceof Error ? error.message : String(error)));
    }
    return token;
  }
 
  /**
   * Validates a token for a given phone number.
   * @param phoneNumber The recipient's phone number
   * @param token The token to validate
   * @returns true if valid, false otherwise
   */
  static validateToken(phoneNumber: string, token: string): boolean {
    const record = tokenStore[phoneNumber];
    if (!record) return false;
    if (record.token !== token) return false;
    if (Date.now() > record.expiresAt) return false;
    // Optionally, delete the token after successful validation
    delete tokenStore[phoneNumber];
    return true;
  }
}
 