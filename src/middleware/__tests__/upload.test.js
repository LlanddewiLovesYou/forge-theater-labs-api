const express = require("express");
const request = require("supertest");
const { uploadSingleFile } = require("../upload");

const buildApp = () => {
  const app = express();
  app.post("/", uploadSingleFile, (req, res) =>
    res.json({ mimetype: req.file?.mimetype, size: req.file?.size }),
  );
  app.use((error, req, res, next) => res.status(400).json({ error: error.message }));
  return app;
};

const upload = (buffer, contentType, field = "image") =>
  request(buildApp()).post("/").attach(field, buffer, { filename: "file", contentType });

describe("upload.uploadSingleFile", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])(
    "uploadSingleFile: accepts %s",
    async (contentType) => {
      const response = await upload(Buffer.from("img"), contentType);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ mimetype: contentType, size: 3 });
    },
  );

  it("uploadSingleFile: rejects other file types", async () => {
    const response = await upload(Buffer.from("text"), "text/plain");

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Only JPEG, PNG, and WEBP images are allowed");
  });

  it("uploadSingleFile: rejects files over 5MB", async () => {
    const response = await upload(Buffer.alloc(5 * 1024 * 1024 + 1), "image/png");

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("File too large");
  });
});
