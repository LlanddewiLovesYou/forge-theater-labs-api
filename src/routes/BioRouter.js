const express = require("express");
const BioController = require("../api/BioController");
const { requireAuthMiddleware } = require("../middleware");
const { uploadSingleFile } = require("../middleware/upload");

const BioRouter = express.Router();

BioRouter.get("/", BioController.readBios);
BioRouter.post("/", requireAuthMiddleware, uploadSingleFile, BioController.addBio);
BioRouter.patch("/:id", requireAuthMiddleware, uploadSingleFile, BioController.updateBio);
BioRouter.delete("/:id", requireAuthMiddleware, BioController.deleteBio);

module.exports = BioRouter;
