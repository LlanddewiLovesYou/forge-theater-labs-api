const PodcastService = require("../services/PodcastService");

const readPodcasts = async (req, res) => {
  try {
    const podcast = await PodcastService.getAllPodcasts();
    res.status(200).json(podcast);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

const addPodcast = async (req, res) => {
  try {
    const { episode, season, title, recordDate, airDate, synopsis, embed } = req.body;

    const hasAllRequiredFields =
      !!episode &&
      season !== undefined &&
      !!title &&
      !!recordDate &&
      !!airDate &&
      !!synopsis &&
      !!embed;

    if (!hasAllRequiredFields) {
      return res.status(400).json({ error: "Missing parameters!" });
    }

    const newPodcast = await PodcastService.createPodcast(req.body);
    return res.status(200).json(newPodcast);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

const deletePodcast = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedPodcast = await PodcastService.destroyPodcast(id);
    return res.status(200).json(deletedPodcast);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

module.exports = {
  addPodcast,
  deletePodcast,
  readPodcasts,
};
