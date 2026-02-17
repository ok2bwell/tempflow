import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
} from "@aws-sdk/client-s3";
import { loadEnv } from "../config/env.js";

const env = loadEnv();

let s3Client: S3Client | null = null;

function getClient(): S3Client {
  if (!env.S3_ENDPOINT || !env.S3_ACCESS_KEY || !env.S3_SECRET_KEY || !env.S3_BUCKET) {
    throw new Error("S3 is not configured");
  }
  if (!s3Client) {
    s3Client = new S3Client({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY,
        secretAccessKey: env.S3_SECRET_KEY,
      },
      forcePathStyle: true,
    });
  }
  return s3Client;
}

export function isS3Configured(): boolean {
  return !!(env.S3_ENDPOINT && env.S3_ACCESS_KEY && env.S3_SECRET_KEY && env.S3_BUCKET);
}

let bucketChecked = false;

async function ensureBucket(): Promise<void> {
  if (bucketChecked) return;
  const client = getClient();
  const bucket = env.S3_BUCKET!;
  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
  }
  // Set public-read policy so images are accessible via URL
  const policy = JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: "*",
        Action: ["s3:GetObject"],
        Resource: [`arn:aws:s3:::${bucket}/*`],
      },
    ],
  });
  try {
    await client.send(new PutBucketPolicyCommand({ Bucket: bucket, Policy: policy }));
  } catch {
    // Policy may already exist or not be supported — non-fatal
  }
  bucketChecked = true;
}

export async function uploadToS3(
  buffer: Buffer,
  key: string,
  contentType: string,
): Promise<string> {
  await ensureBucket();
  const client = getClient();
  await client.send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET!,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }),
  );
  return `${env.S3_ENDPOINT}/${env.S3_BUCKET}/${key}`;
}

export async function deleteFromS3(key: string): Promise<void> {
  const client = getClient();
  await client.send(
    new DeleteObjectCommand({
      Bucket: env.S3_BUCKET!,
      Key: key,
    }),
  );
}

export function urlToKey(url: string): string {
  const bucketPrefix = `${env.S3_ENDPOINT}/${env.S3_BUCKET}/`;
  if (url.startsWith(bucketPrefix)) {
    return url.slice(bucketPrefix.length);
  }
  const parts = url.split(`/${env.S3_BUCKET}/`);
  return parts[parts.length - 1];
}
