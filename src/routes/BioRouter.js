const express = require("express");
const { createBio, readAllBios, updateBio, deleteBio } = require("../api/BioController");
const { requireAuthMiddleware } = require("../middleware/index");
const { uploadSingleFile } = require("../middleware/upload");
const BioRouter = express.Router();

BioRouter.get("/", async (req, res) => {
  try {
    const bios = await readAllBios(req, res);
    res.status(200).json(bios);
  } catch (error) {
    console.error("Error in BioRouter GET /:", error);
    res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
});

BioRouter.post("/", requireAuthMiddleware, uploadSingleFile, async (req, res) => {
  const { name, copy, season, category } = req.body;
  if (!name || !copy || !season || !category) {
    return res.status(400).json({
      error: "Name, copy, season, and category are required",
    });
  }
  const bio = await createBio(req, res);
  if (res.headersSent) {
    return;
  }

  res.status(201).json({ ...bio });
});

BioRouter.patch("/:id", requireAuthMiddleware, uploadSingleFile, async (req, res) => {
  try {
    const updatedBio = await updateBio(req, res);
    res.status(200).json(updatedBio);
  } catch (error) {
    console.error("Error in BioRouter PATCH `/:id` :", error);
    res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
});

BioRouter.delete("/:id", requireAuthMiddleware, async (req, res) => {
  try {
    const deletedBio = await deleteBio(req, res);
    res.status(200).json(deletedBio);
  } catch (error) {
    console.error(" Error in BioRouterDELETE `/:id` :", error);
    res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
});

module.exports = BioRouter;
