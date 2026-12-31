jest.mock("../../api/UserController");
// checkPermissions itself is covered in util/__tests__/permissions.test.js
const mockPermissions = jest.fn();
jest.mock("../../util/permissions", () => ({
  checkPermissions:
    () =>
    (...args) =>
      mockPermissions(...args),
}));

const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const JWT = require("jsonwebtoken");

const UserRouter = require("../UserRouter");
const { createUser, getUsers, getSpecificUser, destroyUser } = require("../../api/UserController");

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/users", UserRouter);
  return app;
};

const validAuthCookie = () => {
  const token = JWT.sign({ sub: "google-sub-123" }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  return [`token=${token}`];
};

describe("UserRouter integration", () => {
  const handlers = [
    ["post", "/users", createUser],
    ["get", "/users", getUsers],
    ["get", "/users/some-sub", getSpecificUser],
    ["delete", "/users/some-user", destroyUser],
  ];
  const adminHandlers = [
    ["get", "/users", getUsers],
    ["delete", "/users/some-user", destroyUser],
  ];

  beforeEach(() => {
    mockPermissions.mockImplementation((req, res, next) => next());
    handlers.forEach(([, , handler]) =>
      handler.mockImplementation(async (req, res) => res.status(200).json({ ok: true })),
    );
  });

  it.each(handlers)("UserRouter %s %s: returns 401 without auth", async (method, path, handler) => {
    const response = await request(buildApp())[method](path);

    expect(response.status).toBe(401);
    expect(handler).not.toHaveBeenCalled();
  });

  it.each(handlers)("UserRouter %s %s: delegates when allowed", async (method, path, handler) => {
    const response = await request(buildApp())[method](path).set("Cookie", validAuthCookie());

    expect(response.status).toBe(200);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it.each(adminHandlers)(
    "UserRouter %s %s: is blocked when the permission check refuses",
    async (method, path, handler) => {
      mockPermissions.mockImplementation((req, res) => res.sendStatus(403));

      const response = await request(buildApp())[method](path).set("Cookie", validAuthCookie());

      expect(response.status).toBe(403);
      expect(handler).not.toHaveBeenCalled();
    },
  );
});
