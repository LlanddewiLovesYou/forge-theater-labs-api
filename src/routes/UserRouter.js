const express = require("express");
const {
  getUsers,
  getSpecificUser,
  destroyUser,
  createUser,
} = require("../api/UserController");
const { requireAuthMiddleware } = require("../middleware");

const UserRouter = express.Router();

UserRouter.post("/", requireAuthMiddleware, createUser);
UserRouter.get("/", requireAuthMiddleware, getUsers);
UserRouter.get("/:sub", requireAuthMiddleware, getSpecificUser);
UserRouter.delete("/:username", requireAuthMiddleware, destroyUser);

module.exports = UserRouter;
