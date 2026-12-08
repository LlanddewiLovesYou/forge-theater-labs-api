jest.mock("../../api/WhitelistController");

const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const JWT = require("jsonwebtoken");

const WhiteListRouter = require("../WhiteListRouter");
const {
  readWhitelist,
  addEntryToWhitelist,
  deleteEntryFromWhitelist,
} = require("../../api/WhitelistController");

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/whitelist", WhiteListRouter);
  return app;
};

const validAuthCookie = () => {
  const token = JWT.sign({ sub: "google-sub-123" }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  return [`token=${token}`];
};

describe("WhiteListRouter integration", () => {
  let app;

  beforeEach(() => {
    app = buildApp();
  });

  describe("GET /whitelist", () => {
    it("WhiteListRouter GET /whitelist: returns 401 when no auth cookie is present", async () => {
      const response = await request(app).get("/whitelist");

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "No token provided" });
      expect(readWhitelist).not.toHaveBeenCalled();
    });

    it("WhiteListRouter GET /whitelist: delegates to readWhitelist when auth is valid", async () => {
      readWhitelist.mockImplementation(async (req, res) => {
        res.status(200).json([{ name: "Angie Nixon", email: "angie@example.com" }]);
      });

      const response = await request(app).get("/whitelist").set("Cookie", validAuthCookie());

      expect(response.status).toBe(200);
      expect(response.body).toEqual([{ name: "Angie Nixon", email: "angie@example.com" }]);
      expect(readWhitelist).toHaveBeenCalledTimes(1);
    });
  });

  describe("POST /whitelist", () => {
    it("WhiteListRouter POST /whitelist: returns 401 when no auth cookie is present", async () => {
      const response = await request(app)
        .post("/whitelist")
        .send({ name: "Angie Nixon", email: "angie@example.com" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "No token provided" });
      expect(addEntryToWhitelist).not.toHaveBeenCalled();
    });

    it("WhiteListRouter POST /whitelist: delegates to addEntryToWhitelist when auth is valid", async () => {
      addEntryToWhitelist.mockImplementation(async (req, res) => {
        res.status(200).json({ _id: "entry-1", ...req.body });
      });

      const payload = { name: "Angie Nixon", email: "angie@example.com" };
      const response = await request(app)
        .post("/whitelist")
        .set("Cookie", validAuthCookie())
        .send(payload);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ _id: "entry-1", ...payload });
      expect(addEntryToWhitelist).toHaveBeenCalledTimes(1);
    });
  });

  describe("DELETE /whitelist/:id", () => {
    it("WhiteListRouter DELETE /whitelist/:id: returns 401 when no auth cookie is present", async () => {
      const response = await request(app).delete("/whitelist/entry-1");

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "No token provided" });
      expect(deleteEntryFromWhitelist).not.toHaveBeenCalled();
    });

    it("WhiteListRouter DELETE /whitelist/:id: delegates to deleteEntryFromWhitelist when auth is valid", async () => {
      deleteEntryFromWhitelist.mockImplementation(async (req, res) => {
        res.status(200).json({ acknowledged: true, deletedCount: 1 });
      });

      const response = await request(app)
        .delete("/whitelist/entry-1")
        .set("Cookie", validAuthCookie());

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ acknowledged: true, deletedCount: 1 });
      expect(deleteEntryFromWhitelist).toHaveBeenCalledTimes(1);
    });
  });
});
