const mockSend = jest.fn();
jest.mock("@aws-sdk/client-s3", () => ({
  S3Client: jest.fn(() => ({ send: mockSend })),
  PutObjectCommand: jest.fn((input) => ({ type: "put", input })),
  DeleteObjectCommand: jest.fn((input) => ({ type: "delete", input })),
  GetObjectCommand: jest.fn((input) => ({ type: "get", input })),
}));
jest.mock("@aws-sdk/s3-request-presigner", () => ({ getSignedUrl: jest.fn() }));
jest.mock("uuid", () => ({ v4: () => "test-uuid" }));

// s3.js reads the bucket name when it is loaded
process.env.AWS_S3_BUCKET_NAME = "test-bucket";
process.env.AWS_REGION = "us-east-2";

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const {
  uploadFileToS3,
  deleteFileFromS3,
  getSignedImageUrl,
  withSignedImageUrl,
} = require("../s3");

describe("s3.uploadFileToS3", () => {
  it("uploadFileToS3: uploads the buffer under the trimmed prefix and returns its location", async () => {
    const buffer = Buffer.from("img");

    const result = await uploadFileToS3(buffer, "image/png", "/background-photos/");

    const imageKey = "background-photos/test-uuid.png";
    expect(mockSend).toHaveBeenCalledWith({
      type: "put",
      input: { Bucket: "test-bucket", Key: imageKey, Body: buffer, ContentType: "image/png" },
    });
    expect(result).toEqual({
      imageKey,
      imageUrl: `https://test-bucket.s3.us-east-2.amazonaws.com/${imageKey}`,
    });
  });

  it.each([
    ["image/jpeg", "jpg"],
    ["image/webp", "webp"],
    ["application/pdf", "bin"],
  ])("uploadFileToS3: stores %s as .%s under the default prefix", async (mimeType, extension) => {
    const { imageKey } = await uploadFileToS3(Buffer.from("x"), mimeType);

    expect(imageKey).toBe(`bio-headshots/test-uuid.${extension}`);
  });

  it("uploadFileToS3: propagates S3 errors", async () => {
    mockSend.mockRejectedValueOnce(new Error("s3 down"));

    await expect(uploadFileToS3(Buffer.from("x"), "image/png")).rejects.toThrow("s3 down");
  });
});

describe("s3.deleteFileFromS3", () => {
  it("deleteFileFromS3: deletes the object with the given key", async () => {
    await deleteFileFromS3("bio-headshots/a.png");

    expect(mockSend).toHaveBeenCalledWith({
      type: "delete",
      input: { Bucket: "test-bucket", Key: "bio-headshots/a.png" },
    });
  });

  it("deleteFileFromS3: does nothing without a key", async () => {
    await deleteFileFromS3(undefined);

    expect(mockSend).not.toHaveBeenCalled();
  });
});

describe("s3 signed URLs", () => {
  beforeEach(() => {
    getSignedUrl.mockImplementation(async (_client, command) => `signed:${command.input.Key}`);
  });

  it("getSignedImageUrl: signs for one hour by default", async () => {
    await expect(getSignedImageUrl("a.png")).resolves.toBe("signed:a.png");
    expect(getSignedUrl).toHaveBeenCalledWith(
      expect.anything(),
      { type: "get", input: { Bucket: "test-bucket", Key: "a.png" } },
      { expiresIn: 3600 },
    );
  });

  it("withSignedImageUrl: signs each item with an imageKey and leaves the others unchanged", async () => {
    const result = await withSignedImageUrl([
      { imageKey: "a.png", imageUrl: "old" },
      { imageUrl: "placeholder" },
    ]);

    expect(result).toEqual([
      { imageKey: "a.png", imageUrl: "signed:a.png" },
      { imageUrl: "placeholder" },
    ]);
  });

  it("withSignedImageUrl: converts mongoose documents to plain objects", async () => {
    const doc = { toObject: () => ({ name: "Jane", imageKey: "a.png" }) };

    await expect(withSignedImageUrl(doc)).resolves.toEqual({
      name: "Jane",
      imageKey: "a.png",
      imageUrl: "signed:a.png",
    });
  });
});
