jest.mock("../../services/BioService", () => ({
  getAllBios: jest.fn(),
  createBio: jest.fn(),
  updateBio: jest.fn(),
  destroyBio: jest.fn(),
}));

const { readBios, addBio, updateBio, deleteBio } = require("../BioController");
const BioService = require("../../services/BioService");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const imageFile = { buffer: Buffer.from("img"), mimetype: "image/png" };

let consoleErrorSpy;

beforeEach(() => {
  jest.clearAllMocks();
  consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleErrorSpy.mockRestore();
});

describe("BioController.readBios", () => {
  it("readBios: returns 200 with the bios for req.body.season", async () => {
    const res = mockRes();
    const bios = [{ name: "Angie Nixon", season: "2" }];
    BioService.getAllBios.mockResolvedValue(bios);

    await readBios({ body: { season: "2" } }, res);

    expect(BioService.getAllBios).toHaveBeenCalledWith("2");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(bios);
  });

  it("readBios: returns 500 without exposing the cause when the service throws", async () => {
    const res = mockRes();
    BioService.getAllBios.mockRejectedValue(new Error("db down"));

    await readBios({ body: {} }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error: Failed to get bios" });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error getting bios:", expect.any(Error));
  });
});

describe("BioController.addBio", () => {
  const body = { name: "Angie Nixon", copy: "lorem ipsum", season: "2", category: "cast" };

  it.each(["name", "copy", "season", "category"])(
    "addBio: returns 400 when %s is missing",
    async (field) => {
      const res = mockRes();

      await addBio({ body: { ...body, [field]: undefined } }, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Name, copy, season, and category are required",
      });
      expect(BioService.createBio).not.toHaveBeenCalled();
    },
  );

  it("addBio: returns 201 with the bio created from req.body and req.file", async () => {
    const res = mockRes();
    const newBio = { _id: "bio-id-123", ...body };
    BioService.createBio.mockResolvedValue(newBio);

    await addBio({ body, file: imageFile }, res);

    expect(BioService.createBio).toHaveBeenCalledWith(body, imageFile);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(newBio);
  });

  it("addBio: sends a single 500 response when the service throws", async () => {
    const res = mockRes();
    BioService.createBio.mockRejectedValue(new Error("db down"));

    await addBio({ body }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error: db down" });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error creating bio:", expect.any(Error));
  });
});

describe("BioController.updateBio", () => {
  it("updateBio: returns 200 with the bio updated from req.body and req.file", async () => {
    const res = mockRes();
    const updates = { name: "new guy" };
    const updatedBio = { _id: "bio-id-123", ...updates };
    BioService.updateBio.mockResolvedValue(updatedBio);

    await updateBio({ params: { id: "bio-id-123" }, body: updates, file: imageFile }, res);

    expect(BioService.updateBio).toHaveBeenCalledWith("bio-id-123", updates, imageFile);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(updatedBio);
  });

  it("updateBio: returns 500 and logs the error when the service throws", async () => {
    const res = mockRes();
    BioService.updateBio.mockRejectedValue(new Error("db down"));

    await updateBio({ params: { id: "bio-id-123" }, body: {} }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error: db down" });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error updating bio:", expect.any(Error));
  });
});

describe("BioController.deleteBio", () => {
  it("deleteBio: returns 200 with the deleted bio", async () => {
    const res = mockRes();
    const deletedBio = { _id: "bio-id-123", name: "Angie Nixon" };
    BioService.destroyBio.mockResolvedValue(deletedBio);

    await deleteBio({ params: { id: "bio-id-123" } }, res);

    expect(BioService.destroyBio).toHaveBeenCalledWith("bio-id-123");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(deletedBio);
  });

  it("deleteBio: returns 500 and logs the error when the service throws", async () => {
    const res = mockRes();
    BioService.destroyBio.mockRejectedValue(new Error("db down"));

    await deleteBio({ params: { id: "bio-id-123" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error: db down" });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Error deleting bio:", expect.any(Error));
  });
});
