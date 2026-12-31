const express = require("express");
const PodcastController = require("../api/PodcastController");
const { requireAuthMiddleware } = require("../middleware");

const PodcastRouter = express.Router();

PodcastRouter.get("/", PodcastController.readPodcasts);
PodcastRouter.post("/", requireAuthMiddleware, PodcastController.addPodcast);
PodcastRouter.delete("/:id", requireAuthMiddleware, PodcastController.deletePodcast);

module.exports = PodcastRouter;
