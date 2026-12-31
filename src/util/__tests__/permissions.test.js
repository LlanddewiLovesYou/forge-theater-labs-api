jest.mock("../../services/OAuthService");

const JWT = require("jsonwebtoken");
const { checkPermissions } = require("../permissions");
const { requireAuthMiddleware } = require("../../middleware");
const { getUserByGoogleUserId } = require("../../services/OAuthService");

describe("permissions.checkPermissions", () => {
  it("checkPermissions: calls next for an admin", async () => {
    getUserByGoogleUserId.mockResolvedValue({ isAdmin: true });
    const res = { sendStatus: jest.fn() };
    const next = jest.fn();

    await checkPermissions("admin")({ userId: "google-sub-123" }, res, next);

    expect(getUserByGoogleUserId).toHaveBeenCalledWith("google-sub-123");
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.sendStatus).not.toHaveBeenCalled();
  });

  it("checkPermissions: responds 403 for a non-admin", async () => {
    getUserByGoogleUserId.mockResolvedValue({ isAdmin: false });
    const res = { sendStatus: jest.fn() };
    const next = jest.fn();

    await checkPermissions("admin")({ userId: "google-sub-123" }, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("checkPermissions: responds 403 when the user no longer exists", async () => {
    getUserByGoogleUserId.mockResolvedValue(undefined);
    const res = { sendStatus: jest.fn() };
    const next = jest.fn();

    await checkPermissions("admin")({ userId: "google-sub-123" }, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("checkPermissions: lets an admin through after requireAuthMiddleware", async () => {
    getUserByGoogleUserId.mockResolvedValue({ isAdmin: true });
    const token = JWT.sign({ sub: "google-sub-123" }, process.env.JWT_SECRET);
    const req = { cookies: { token } };
    const res = { sendStatus: jest.fn() };
    const next = jest.fn();

    await requireAuthMiddleware(req, res, jest.fn());
    await checkPermissions("admin")(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });
});
