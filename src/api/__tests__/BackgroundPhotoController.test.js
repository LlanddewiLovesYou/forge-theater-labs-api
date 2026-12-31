jest.mock("../../util/s3", () => ({}));
jest.mock("../../services/BackgroundPhotoService");

const {
  readBackgroundPhotos,
  addBackgroundPhoto,
  deleteBackgroundPhoto,
} = require("../BackgroundPhotoController");
const BackgroundPhotoService = require("../../services/BackgroundPhotoService");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

const file = { buffer: Buffer.from("img"), mimetype: "image/png" };

describe("BackgroundPhotoController.readBackgroundPhotos", () => {
  it("readBackgroundPhotos: returns 200 with all photos", async () => {
    const res = mockRes();
    BackgroundPhotoService.getAllBackgroundPhotos.mockResolvedValue([{ key: "home" }]);

    await readBackgroundPhotos({}, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([{ key: "home" }]);
  });

  it("readBackgroundPhotos: returns 500 when the service throws", async () => {
    const res = mockRes();
    BackgroundPhotoService.getAllBackgroundPhotos.mockRejectedValue(new Error("db down"));

    await readBackgroundPhotos({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});

describe("BackgroundPhotoController.addBackgroundPhoto", () => {
  it("addBackgroundPhoto: creates the photo and returns 200", async () => {
    const res = mockRes();
    BackgroundPhotoService.createBackgroundPhoto.mockResolvedValue({ key: "home" });

    await addBackgroundPhoto({ body: { key: "home" }, file }, res);

    expect(BackgroundPhotoService.createBackgroundPhoto).toHaveBeenCalledWith("home", file);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ key: "home" });
  });

  it.each([
    ["key", { body: {}, file }],
    ["file", { body: { key: "home" } }],
  ])("addBackgroundPhoto: returns 400 when the %s is missing", async (_missing, req) => {
    const res = mockRes();

    await addBackgroundPhoto(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "'key' and 'imageFile' are required" });
    expect(BackgroundPhotoService.createBackgroundPhoto).not.toHaveBeenCalled();
  });

  it("addBackgroundPhoto: logs and returns 500 when the service throws", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = mockRes();
    BackgroundPhotoService.createBackgroundPhoto.mockRejectedValue(new Error("s3 down"));

    await addBackgroundPhoto({ body: { key: "home" }, file }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: s3 down" });
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});

describe("BackgroundPhotoController.deleteBackgroundPhoto", () => {
  it("deleteBackgroundPhoto: deletes by req.params.id and returns 200", async () => {
    const res = mockRes();
    BackgroundPhotoService.destroyBackgroundPhoto.mockResolvedValue({ deletedCount: 1 });

    await deleteBackgroundPhoto({ params: { id: "photo-1" } }, res);

    expect(BackgroundPhotoService.destroyBackgroundPhoto).toHaveBeenCalledWith("photo-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ deletedCount: 1 });
  });

  it("deleteBackgroundPhoto: returns 500 when the service throws", async () => {
    const res = mockRes();
    BackgroundPhotoService.destroyBackgroundPhoto.mockRejectedValue(new Error("db down"));

    await deleteBackgroundPhoto({ params: { id: "photo-1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});
