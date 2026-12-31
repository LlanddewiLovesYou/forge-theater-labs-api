jest.mock("../../util/s3", () => ({}));
jest.mock("../../api/BackgroundPhotoController");

const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const JWT = require("jsonwebtoken");

const BackgroundPhotoRouter = require("../BackgroundPhotoRouter");
const {
  readBackgroundPhotos,
  addBackgroundPhoto,
  deleteBackgroundPhoto,
} = require("../../api/BackgroundPhotoController");

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/background-photo", BackgroundPhotoRouter);
  return app;
};

const validAuthCookie = () => {
  const token = JWT.sign({ sub: "google-sub-123" }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  return [`token=${token}`];
};

describe("BackgroundPhotoRouter integration", () => {
  it("BackgroundPhotoRouter GET /background-photo: is public", async () => {
    readBackgroundPhotos.mockImplementation(async (req, res) => res.status(200).json([]));

    const response = await request(buildApp()).get("/background-photo");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("BackgroundPhotoRouter POST /background-photo: returns 401 when no auth cookie is present", async () => {
    const response = await request(buildApp()).post("/background-photo");

    expect(response.status).toBe(401);
    expect(addBackgroundPhoto).not.toHaveBeenCalled();
  });

  it("BackgroundPhotoRouter POST /background-photo: parses the multipart upload before the controller", async () => {
    addBackgroundPhoto.mockImplementation(async (req, res) =>
      res.status(200).json({ key: req.body.key, content: req.file.buffer.toString() }),
    );

    const response = await request(buildApp())
      .post("/background-photo")
      .set("Cookie", validAuthCookie())
      .field("key", "home")
      .attach("image", Buffer.from("img"), { filename: "a.png", contentType: "image/png" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ key: "home", content: "img" });
  });

  it("BackgroundPhotoRouter DELETE /background-photo/:id: returns 401 when no auth cookie is present", async () => {
    const response = await request(buildApp()).delete("/background-photo/photo-1");

    expect(response.status).toBe(401);
    expect(deleteBackgroundPhoto).not.toHaveBeenCalled();
  });

  it("BackgroundPhotoRouter DELETE /background-photo/:id: delegates when auth is valid", async () => {
    deleteBackgroundPhoto.mockImplementation(async (req, res) =>
      res.status(200).json({ id: req.params.id }),
    );

    const response = await request(buildApp())
      .delete("/background-photo/photo-1")
      .set("Cookie", validAuthCookie());

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: "photo-1" });
  });
});
