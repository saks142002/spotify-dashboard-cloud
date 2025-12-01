import { LambdaClient } from "@aws-sdk/client-lambda";
import { S3Client } from "@aws-sdk/client-s3";
import { AthenaClient } from "@aws-sdk/client-athena";

// The error message indicated the bucket is in us-east-2
const REGION = process.env.AWS_REGION || "us-east-2";

// Initialize AWS Clients
// Credentials are automatically loaded from environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
// or from the shared credentials file if running locally with a profile.

export const lambdaClient = new LambdaClient({ region: REGION });
export const s3Client = new S3Client({ region: REGION });
export const athenaClient = new AthenaClient({ region: REGION });

export const LAMBDA_FUNCTIONS = {
    GET_DASHBOARD_STATS: "getDashboardStats",
    QUERY_ATHENA: "queryAthena",
    GET_TRACKS: "getTracks",
    LIST_S3_OBJECTS: "listS3Objects",
};
