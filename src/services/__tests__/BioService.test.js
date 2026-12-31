jest.mock("../../models/bio");
jest.mock("../../util/s3", () => ({
  uploadFileToS3: jest.fn(),
  deleteFileFromS3: jest.fn(),
  withSignedImageUrl: jest.fn(async (bioOrBios) => bioOrBios),
}));

const Bio = require("../../models/bio");
const { uploadFileToS3, deleteFileFromS3 } = require("../../util/s3");
const {
  insertBio,
  getAllBios,
  updateBioById,
  deleteBioById,
  showAllBios,
} = require("../BioService");

describe("BioService.insertBio", () => {
  it("insertBio: creates a bio with the placeholder image when no file is given and returns its plain document data", async () => {
    const userData = { name: "Angie Nixon", copy: "lorem ipsum", season: "2" };
    const createdDoc = { _doc: { _id: "abc123", ...userData } };
    Bio.create = jest.fn().mockResolvedValue(createdDoc);

    const result = await insertBio(userData);

    expect(Bio.create).toHaveBeenCalledWith({
      ...userData,
      imageUrl: expect.stringContaining("/bio-headshots/"),
    });
    expect(result).toEqual(createdDoc._doc);
  });

  it("insertBio: propagates errors from Bio.create", async () => {
    Bio.create = jest.fn().mockRejectedValue(new Error("db down"));

    await expect(insertBio({ name: "x", copy: "y", season: "1" })).rejects.toThrow("db down");
  });
});

describe("BioService.getAllBios", () => {
  it("getAllBios: returns only bios matching the given season when provided", async () => {
    const allBios = [
      { name: "A", season: "1" },
      { name: "B", season: "2" },
      { name: "C", season: "2" },
    ];
    Bio.find = jest.fn().mockResolvedValue(allBios);

    const result = await getAllBios("2");

    expect(Bio.find).toHaveBeenCalledWith();
    expect(result).toEqual([allBios[1], allBios[2]]);
  });

  it("getAllBios: returns all bios as a flat list when no season is provided", async () => {
    const allBios = [
      { name: "A", season: "0" },
      { name: "B", season: "1" },
      { name: "C", season: "1" },
    ];
    Bio.find = jest.fn().mockResolvedValue(allBios);

    const result = await getAllBios(undefined);

    expect(result).toEqual(allBios);
  });

  it("getAllBios: propagates errors from Bio.find", async () => {
    Bio.find = jest.fn().mockRejectedValue(new Error("db down"));

    await expect(getAllBios("1")).rejects.toThrow("db down");
  });
});

describe("BioService.updateBioById", () => {
  it("updateBioById: updates the bio matching bioId with the given fields and returns the updated document", async () => {
    const updates = { name: "new guy", copy: "THIS IS SOME NEW COPY", season: "1" };
    const updatedBio = { _id: "bio-id-123", ...updates };
    Bio.findOneAndUpdate = jest.fn().mockResolvedValue(updatedBio);

    const result = await updateBioById("bio-id-123", updates);

    expect(Bio.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: "bio-id-123" },
      { $set: { ...updates } },
      { new: true },
    );
    expect(result).toEqual(updatedBio);
  });

  it("updateBioById: propagates errors from Bio.findOneAndUpdate", async () => {
    Bio.findOneAndUpdate = jest.fn().mockRejectedValue(new Error("db down"));

    await expect(updateBioById("bio-id-123", { name: "x" })).rejects.toThrow("db down");
  });
});

describe("BioService.deleteBioById", () => {
  it("deleteBioById: deletes the bio matching bioId and returns the deletion result", async () => {
    const deletedBio = { _id: "bio-id-123", name: "Angie Nixon" };
    Bio.findOneAndDelete = jest.fn().mockResolvedValue(deletedBio);

    const result = await deleteBioById("bio-id-123");

    expect(Bio.findOneAndDelete).toHaveBeenCalledWith({ _id: "bio-id-123" });
    expect(result).toEqual(deletedBio);
  });

  it("deleteBioById: propagates errors from Bio.findOneAndDelete", async () => {
    Bio.findOneAndDelete = jest.fn().mockRejectedValue(new Error("db down"));

    await expect(deleteBioById("bio-id-123")).rejects.toThrow("db down");
  });
});

describe("BioService image handling", () => {
  const imageFile = { buffer: Buffer.from("img"), mimetype: "image/png" };
  const upload = { imageUrl: "https://bucket/new.png", imageKey: "bio-headshots/new.png" };
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    uploadFileToS3.mockResolvedValue(upload);
    deleteFileFromS3.mockResolvedValue(undefined);
    Bio.findById = jest.fn().mockResolvedValue({ imageKey: "bio-headshots/old.png" });
    Bio.findOneAndUpdate = jest.fn().mockResolvedValue({ _id: "bio-id-123", ...upload });
    Bio.findOneAndDelete = jest.fn().mockResolvedValue({ _id: "bio-id-123" });
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("insertBio: uploads the file and stores its location", async () => {
    Bio.create = jest.fn().mockResolvedValue({ _doc: { name: "Jane", ...upload } });

    const result = await insertBio({ name: "Jane" }, imageFile);

    expect(uploadFileToS3).toHaveBeenCalledWith(imageFile.buffer, "image/png", "/bio-headshots");
    expect(Bio.create).toHaveBeenCalledWith({ name: "Jane", ...upload });
    expect(result).toEqual({ name: "Jane", ...upload });
  });

  it("updateBioById: stores the new image and deletes the old one", async () => {
    await updateBioById("bio-id-123", { name: "Jane" }, imageFile);

    expect(Bio.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: "bio-id-123" },
      { $set: { name: "Jane", ...upload } },
      { new: true },
    );
    expect(deleteFileFromS3).toHaveBeenCalledWith("bio-headshots/old.png");
  });

  it("updateBioById: does not delete anything when the bio had no stored image", async () => {
    Bio.findById.mockResolvedValue({});

    await updateBioById("bio-id-123", {}, imageFile);

    expect(deleteFileFromS3).not.toHaveBeenCalled();
  });

  it("updateBioById: still updates the bio when deleting the old image fails", async () => {
    deleteFileFromS3.mockRejectedValue(new Error("s3 down"));

    await expect(updateBioById("bio-id-123", {}, imageFile)).resolves.toMatchObject(upload);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("deleteBioById: deletes the stored image along with the bio", async () => {
    await deleteBioById("bio-id-123");

    expect(deleteFileFromS3).toHaveBeenCalledWith("bio-headshots/old.png");
    expect(Bio.findOneAndDelete).toHaveBeenCalledWith({ _id: "bio-id-123" });
  });

  it("deleteBioById: still deletes the bio when deleting the image fails", async () => {
    deleteFileFromS3.mockRejectedValue(new Error("s3 down"));

    await expect(deleteBioById("bio-id-123")).resolves.toEqual({ _id: "bio-id-123" });
    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});

describe("BioService.showAllBios", () => {
  it("showAllBios: returns every bio", async () => {
    Bio.find = jest.fn().mockResolvedValue([{ name: "A" }]);

    await expect(showAllBios()).resolves.toEqual([{ name: "A" }]);
  });
});
