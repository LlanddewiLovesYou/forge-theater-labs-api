jest.mock("../../api/BioController", () => ({
  readBios: jest.fn(),
  addBio: jest.fn(),
  updateBio: jest.fn(),
  deleteBio: jest.fn(),
}));

const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const JWT = require("jsonwebtoken");

const BioRouter = require("../BioRouter");
const { readBios, addBio, updateBio, deleteBio } = require("../../api/BioController");

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/bios", BioRouter);
  return app;
};

const validAuthCookie = () => {
  const token = JWT.sign({ sub: "google-sub-123" }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  return [`token=${token}`];
};

describe("BioRouter integration", () => {
  const protectedHandlers = [
    ["post", "/bios", addBio],
    ["patch", "/bios/bio-id-123", updateBio],
    ["delete", "/bios/bio-id-123", deleteBio],
  ];
  const uploadHandlers = protectedHandlers.slice(0, 2);

  beforeEach(() => {
    jest.clearAllMocks();
    [readBios, addBio, updateBio, deleteBio].forEach((handler) =>
      handler.mockImplementation(async (req, res) =>
        res.status(200).json({ id: req.params.id, body: req.body, file: req.file?.originalname }),
      ),
    );
  });

  it("BioRouter get /bios: delegates to readBios without auth", async () => {
    const response = await request(buildApp()).get("/bios");

    expect(response.status).toBe(200);
    expect(readBios).toHaveBeenCalledTimes(1);
  });

  it.each(protectedHandlers)(
    "BioRouter %s %s: returns 401 when no auth cookie is present",
    async (method, path, handler) => {
      const response = await request(buildApp())[method](path);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "No token provided" });
      expect(handler).not.toHaveBeenCalled();
    },
  );

  it.each(protectedHandlers)(
    "BioRouter %s %s: delegates when auth is valid",
    async (method, path, handler) => {
      const response = await request(buildApp())
        [method](path)
        .set("Cookie", validAuthCookie())
        .send({ name: "Angie Nixon" });

      expect(response.status).toBe(200);
      expect(response.body.body).toEqual({ name: "Angie Nixon" });
      expect(response.body.id).toBe(path.split("/")[2]);
      expect(handler).toHaveBeenCalledTimes(1);
    },
  );

  it.each(uploadHandlers)(
    "BioRouter %s %s: parses the uploaded image and form fields",
    async (method, path) => {
      const response = await request(buildApp())
        [method](path)
        .set("Cookie", validAuthCookie())
        .field("name", "Angie Nixon")
        .attach("image", Buffer.from("img"), { filename: "a.png", contentType: "image/png" });

      expect(response.body).toMatchObject({ body: { name: "Angie Nixon" }, file: "a.png" });
    },
  );
});
