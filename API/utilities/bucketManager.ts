import AWS from 'aws-sdk';
import path from 'path';
import { getSecret } from './awsSecretsManager';
 
const s3 = new AWS.S3();
 
/**
 * Determines the MIME type based on the file extension.
 * @param {string} fileName - The name of the file.
 * @returns {string} The MIME type.
 */
export const getMimeTypeFromFileName = (fileName: string): string => {
  const ext = path.extname(fileName).toLowerCase();
  switch (ext) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    case '.gif':
      return 'image/gif';
    case '.webp':
      return 'image/webp';
    case '.svg':
      return 'image/svg+xml';
    default:
      return 'application/octet-stream';
  }
};
 
export const getURLFromBucketToSave = async ( fileName: string, fileType: string): Promise<string> => {
 
  const bucketName = process.env.PICTURES_BUCKET_NAME || "acc-user-media-us-west-2-dev";
 
  const params = {
    Bucket: bucketName,
    Key: `photo/${fileName}`,
    Expires: 60,
    ContentType: fileType
  };
 
  try {
    const uploadUrl = await new Promise<string>((resolve, reject) => {
      s3.getSignedUrl('putObject', params, (err, url) => {
        if (err) reject(err);
        else resolve(url);
      });
    });
    return  uploadUrl;
  } catch (err) {
    return '';
  }
};
 
export const getPhotoUrl = async ( fileName: string): Promise<string> => {
  
  const bucketName = process.env.PICTURES_BUCKET_NAME || "acc-user-media-us-west-2-dev";
 
  try {
  const signedUrl = await new Promise<string>((resolve, reject) => {
    s3.getSignedUrl('getObject', {
      Bucket: bucketName,
      Key: `photo/${fileName}`,
      Expires: 60 // seconds
    }, (err, url) => {
      if (err) reject(err);
      else resolve(url);
    });
  });
  return  signedUrl ;
  } catch (err) {
    return '';
  }
};