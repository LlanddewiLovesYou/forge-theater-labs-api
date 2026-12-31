jest.mock("../../util/s3", () => ({}));
jest.mock("../../services/BioService");

const { createBio, readAllBios, updateBio, deleteBio } = require("../BioController");
const {
  insertBio,
  getAllBios,
  updateBioById,
  deleteBioById,
} = require("../../services/BioService");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("BioController.createBio", () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("createBio: inserts the bio from req.body and req.file and returns it", async () => {
    const userData = { name: "Angie Nixon", copy: "lorem ipsum", season: "2" };
    const imageFile = { buffer: Buffer.from("img"), mimetype: "image/png" };
    const req = { body: userData, file: imageFile };
    const res = mockRes();
    const newBio = { _id: "bio-id-123", ...userData };
    insertBio.mockResolvedValue(newBio);

    const result = await createBio(req, res);

    expect(insertBio).toHaveBeenCalledWith(userData, imageFile);
    expect(result).toEqual(newBio);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it("createBio: returns 500 and logs the error when insertBio throws", async () => {
    const req = { body: { name: "x", copy: "y", season: "1" } };
    const res = mockRes();
    insertBio.mockRejectedValue(new Error("db down"));

    const result = await createBio(req, res);

    expect(result).toBeUndefined();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error: db down" });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error creating bio:", expect.any(Error));
  });
});

describe("BioController.readAllBios", () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("readAllBios: fetches bios filtered by req.body.season and returns them", async () => {
    const req = { body: { season: "2" } };
    const res = mockRes();
    const bios = [{ name: "Angie Nixon", season: "2" }];
    getAllBios.mockResolvedValue(bios);

    const result = await readAllBios(req, res);

    expect(getAllBios).toHaveBeenCalledWith("2");
    expect(result).toEqual(bios);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it("readAllBios: logs and rethrows a wrapped error when getAllBios throws", async () => {
    const req = { body: {} };
    const res = mockRes();
    getAllBios.mockRejectedValue(new Error("db down"));

    await expect(readAllBios(req, res)).rejects.toThrow("Failed to get bios");
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error getting all bios:", expect.any(Error));
  });
});

describe("BioController.updateBio", () => {
  it("updateBio: updates the bio identified by req.params.id using req.body and req.file and returns it", async () => {
    const updates = { name: "new guy", copy: "THIS IS SOME NEW COPY", season: "1" };
    const imageFile = { buffer: Buffer.from("img"), mimetype: "image/png" };
    const req = { params: { id: "bio-id-123" }, body: updates, file: imageFile };
    const res = mockRes();
    const updatedBio = { _id: "bio-id-123", ...updates };
    updateBioById.mockResolvedValue(updatedBio);

    const result = await updateBio(req, res);

    expect(updateBioById).toHaveBeenCalledWith("bio-id-123", updates, imageFile);
    expect(result).toEqual(updatedBio);
  });

  it("updateBio: propagates errors from updateBioById to the caller", async () => {
    const req = { params: { id: "bio-id-123" }, body: { name: "x" } };
    const res = mockRes();
    updateBioById.mockRejectedValue(new Error("db down"));

    await expect(updateBio(req, res)).rejects.toThrow("db down");
  });
});

describe("BioController.deleteBio", () => {
  it("deleteBio: deletes the bio identified by req.params.id and returns the result", async () => {
    const req = { params: { id: "bio-id-123" } };
    const res = mockRes();
    const deletedBio = { _id: "bio-id-123", name: "Angie Nixon" };
    deleteBioById.mockResolvedValue(deletedBio);

    const result = await deleteBio(req, res);

    expect(deleteBioById).toHaveBeenCalledWith("bio-id-123");
    expect(result).toEqual(deletedBio);
  });

  it("deleteBio: propagates errors from deleteBioById to the caller", async () => {
    const req = { params: { id: "bio-id-123" } };
    const res = mockRes();
    deleteBioById.mockRejectedValue(new Error("db down"));

    await expect(deleteBio(req, res)).rejects.toThrow("db down");
  });
});
