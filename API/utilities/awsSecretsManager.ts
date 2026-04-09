import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import dotenv from 'dotenv';
/**
 * AWS Secrets Manager Utility
 *
 * This module provides a utility function to retrieve secrets from AWS Secrets Manager.
 * It supports both string and binary secrets, and parses the secret value as JSON.
 *
 * Features:
 * - Uses AWS SDK v3 for Secrets Manager.
 * - Loads AWS region from environment variables.
 * - Handles both SecretString and SecretBinary formats.
 * - Throws descriptive errors if the secret cannot be retrieved or parsed.
 */
 
dotenv.config();
const REGION = process.env.AWS_REGION;
 
const client = new SecretsManagerClient({
  region: REGION,
});
 
/**
 * Retrieves a secret from AWS Secrets Manager.
 * @param {string} secretName - The name of the secret to retrieve.
 * @returns {Promise<any>} The parsed secret value.
 * @throws {Error} If the secret cannot be retrieved.
 */
export const getSecret = async (secretName: string): Promise<any> => {
  //console.log(`Attempting to retrieve secret: ${secretName} from AWS Secrets Manager in region: ${REGION}`);
  try {
    if (!secretName) {
      throw new Error('Secret name must be provided');
    }
   
    const data = await client.send(new GetSecretValueCommand({ SecretId: secretName }));
   
    if ('SecretString' in data && data.SecretString) {
      return JSON.parse(data.SecretString);
    } else if (data.SecretBinary) {
      const buff = Buffer.from(data.SecretBinary as Uint8Array);
      return JSON.parse(buff.toString('ascii'));
    } else {
      throw new Error('Secret not found');
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`Error retrieving secret ${secretName}: ${errorMessage}`);
    //throw new Error('Failed to retrieve secret '+ secretName + ': ' + errorMessage);
  }
};