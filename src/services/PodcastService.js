const Podcast = require("../models/podcast");

const getAllPodcasts = async () => {
  return await Podcast.find();
};

const createPodcast = async ({
  episode,
  season,
  title,
  recordDate,
  airDate,
  synopsis,
  embed,
  credits,
  recordedAt,
}) => {
  console.log({ credits });
  return await Podcast.findOneAndUpdate(
    { recordDate, title },
    { $set: { episode, season, title, recordDate, airDate, synopsis, embed, credits, recordedAt } },
    { new: true, upsert: true },
  );
};

const destroyPodcast = async (id) => {
  return await Podcast.deleteOne({ _id: id });
};

module.exports = {
  createPodcast,
  getAllPodcasts,
  destroyPodcast,
};
