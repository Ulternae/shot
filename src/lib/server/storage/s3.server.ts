import "server-only";

import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { serverEnv } from "@/config/env.server";
import { sha256Hex } from "@/features/capture/lib/capture-hash";

interface CreatePresignedPutUrlParams {
  contentType: string;
  expiresInSeconds?: number;
  key: string;
}

interface CreatePresignedGetUrlParams {
  expiresInSeconds?: number;
  key: string;
}

interface ReadS3ObjectParams {
  key: string;
}

interface S3ObjectMetadata {
  contentLength: number | null;
  contentType: null | string;
}

const s3Client = new S3Client({
  credentials: {
    accessKeyId: serverEnv.S3_ACCESS_KEY_ID,
    secretAccessKey: serverEnv.S3_SECRET_ACCESS_KEY,
  },
  endpoint: serverEnv.S3_ENDPOINT,
  forcePathStyle: Boolean(serverEnv.S3_ENDPOINT),
  region: serverEnv.S3_REGION,
});

const createPresignedPutUrl = async ({
  contentType,
  expiresInSeconds = 60 * 5,
  key,
}: CreatePresignedPutUrlParams) => {
  const command = new PutObjectCommand({
    Bucket: serverEnv.S3_BUCKET,
    ContentType: contentType,
    Key: key,
  });

  return getSignedUrl(s3Client, command, {
    expiresIn: expiresInSeconds,
  });
};

const createPresignedGetUrl = async ({
  expiresInSeconds = 60 * 5,
  key,
}: CreatePresignedGetUrlParams) => {
  const command = new GetObjectCommand({
    Bucket: serverEnv.S3_BUCKET,
    Key: key,
  });

  return getSignedUrl(s3Client, command, {
    expiresIn: expiresInSeconds,
  });
};

const readS3ObjectBytes = async ({ key }: ReadS3ObjectParams) => {
  const response = await s3Client.send(
    new GetObjectCommand({
      Bucket: serverEnv.S3_BUCKET,
      Key: key,
    }),
  );

  if (!response.Body) {
    throw new Error(`S3 object has no body: ${key}`);
  }

  return response.Body.transformToByteArray();
};

const getS3ObjectMetadata = async ({
  key,
}: ReadS3ObjectParams): Promise<S3ObjectMetadata> => {
  const response = await s3Client.send(
    new HeadObjectCommand({
      Bucket: serverEnv.S3_BUCKET,
      Key: key,
    }),
  );

  return {
    contentLength: response.ContentLength ?? null,
    contentType: response.ContentType ?? null,
  };
};

const calculateS3ObjectSha256 = async ({ key }: ReadS3ObjectParams) => {
  const bytes = await readS3ObjectBytes({ key });

  return sha256Hex(bytes);
};

export {
  calculateS3ObjectSha256,
  createPresignedGetUrl,
  createPresignedPutUrl,
  getS3ObjectMetadata,
  readS3ObjectBytes,
  s3Client,
};
export type {
  CreatePresignedGetUrlParams,
  CreatePresignedPutUrlParams,
  ReadS3ObjectParams,
  S3ObjectMetadata,
};
