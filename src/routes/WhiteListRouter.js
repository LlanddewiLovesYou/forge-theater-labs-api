const express = require("express");
const { requireAuthMiddleware } = require("../middleware");
const WhitelistController = require("../api/WhitelistController");
// const WhiteList = require("../models/whitelist");

const WhiteListRouter = express.Router();

WhiteListRouter.get("/", requireAuthMiddleware, WhitelistController.readWhitelist);
WhiteListRouter.post("/", requireAuthMiddleware, WhitelistController.addEntryToWhitelist);
WhiteListRouter.delete("/:id", requireAuthMiddleware, WhitelistController.deleteEntryFromWhitelist);

module.exports = WhiteListRouter;
