jest.mock("../../models/backgroundphoto");
jest.mock("../../util/s3", () => ({
  uploadFileToS3: jest.fn(),
  deleteFileFromS3: jest.fn(),
  withSignedImageUrl: jest.fn(),
}));

const BackgroundPhoto = require("../../models/backgroundphoto");
const { uploadFileToS3, withSignedImageUrl } = require("../../util/s3");
const {
  getAllBackgroundPhotos,
  createBackgroundPhoto,
  destroyBackgroundPhoto,
} = require("../BackgroundPhotoService");

const imageFile = { buffer: Buffer.from("img"), mimetype: "image/png" };

describe("BackgroundPhotoService", () => {
  let consoleLogSpy;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it("getAllBackgroundPhotos: queries every photo", async () => {
    BackgroundPhoto.find = jest.fn().mockResolvedValue([]);

    await expect(getAllBackgroundPhotos()).resolves.toEqual([]);
    expect(BackgroundPhoto.find).toHaveBeenCalledWith();
  });

  it("createBackgroundPhoto: uploads the image, upserts by key and returns a signed URL", async () => {
    const upload = {
      imageUrl: "https://bucket/photo.png",
      imageKey: "background-photos/photo.png",
    };
    const doc = { _id: "photo-1", key: "home", ...upload };
    uploadFileToS3.mockResolvedValue(upload);
    BackgroundPhoto.findOneAndUpdate = jest.fn().mockResolvedValue({ _doc: doc });
    withSignedImageUrl.mockResolvedValue({ ...doc, imageUrl: "https://signed" });

    const result = await createBackgroundPhoto("home", imageFile);

    expect(uploadFileToS3).toHaveBeenCalledWith(
      imageFile.buffer,
      "image/png",
      "/background-photos",
    );
    expect(BackgroundPhoto.findOneAndUpdate).toHaveBeenCalledWith(
      { key: "home" },
      { $set: { key: "home", ...upload } },
      { new: true, upsert: true },
    );
    expect(withSignedImageUrl).toHaveBeenCalledWith(doc);
    expect(result.imageUrl).toBe("https://signed");
  });

  it("createBackgroundPhoto: does not touch the database when the upload fails", async () => {
    uploadFileToS3.mockRejectedValue(new Error("s3 down"));
    BackgroundPhoto.findOneAndUpdate = jest.fn();

    await expect(createBackgroundPhoto("home", imageFile)).rejects.toThrow("s3 down");
    expect(BackgroundPhoto.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("destroyBackgroundPhoto: deletes the photo matching the id", async () => {
    BackgroundPhoto.deleteOne = jest.fn().mockResolvedValue({ deletedCount: 1 });

    await expect(destroyBackgroundPhoto("photo-1")).resolves.toEqual({ deletedCount: 1 });
    expect(BackgroundPhoto.deleteOne).toHaveBeenCalledWith({ _id: "photo-1" });
  });
});
