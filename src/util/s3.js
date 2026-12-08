const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { v4: uuidv4 } = require("uuid");
const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const getSignedImageUrl = (key, expiresIn = 3600) =>
  getSignedUrl(s3Client, new GetObjectCommand({ Bucket: BUCKET_NAME, Key: key }), { expiresIn });

const withSignedImageUrl = async (bioOrBios) => {
  if (Array.isArray(bioOrBios)) {
    return Promise.all(bioOrBios.map((bio) => withSignedImageUrl(bio)));
  }

  const obj = bioOrBios?.toObject ? bioOrBios.toObject() : bioOrBios;
  if (obj?.imageKey) obj.imageUrl = await getSignedImageUrl(obj.imageKey);
  return obj;
};

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

const getExtensionFromMimeType = (mimeType) => {
  const map = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  return map[mimeType] || "bin";
};

const uploadFileToS3 = async (buffer, mimeType, keyPrefix) => {
  const extension = getExtensionFromMimeType(mimeType);
  const sanitizedPrefix = String(keyPrefix || "bio-headshots").replace(/^\/+|\/+$/g, "");
  const key = `${sanitizedPrefix}/${uuidv4()}.${extension}`;

  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    }),
  );

  const imageUrl = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

  return { imageUrl, imageKey: key };
};

const deleteFileFromS3 = async (key) => {
  if (!key) return;

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    }),
  );
};

module.exports = { uploadFileToS3, deleteFileFromS3, getSignedImageUrl, withSignedImageUrl };
