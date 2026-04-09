import serverlessExpress from '@vendia/serverless-express';
import app from '../index';
//import { warmupSequelizeConnection } from '../models/database';
//import { warmupTokenGeneration } from '../utilities/middleware';

let isLambdaWarm = false;
export const handler = async (event: any, context: any) => {
  // Handle EventBridge warmup event
  console.log("Received event:", JSON.stringify(event));
  // if (event && event.warmup === true) {
  //   if(isLambdaWarm) {
  //     return { statusCode: 200, body: "Already warm!" };
  //   }
  //   console.log("Warm-up event received.");
  //   //await warmupSequelizeConnection();
  //   //await warmupTokenGeneration();
  //   isLambdaWarm = true;
  //   return { statusCode: 200, body: "Warmed up!" };
  // }
  
  //isLambdaWarm = true;
  const expressHandler = serverlessExpress({ app });
  return expressHandler(event, context);
};