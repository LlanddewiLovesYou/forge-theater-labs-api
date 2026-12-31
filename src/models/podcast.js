const mongoose = require("mongoose");

const CreditSchema = new mongoose.Schema({
  label: {
    type: String,
    required: true,
  },
  credit: {
    type: String,
    required: true,
  },
});

const PodcastSchema = new mongoose.Schema(
  {
    episode: {
      type: Number,
      required: true,
    },
    season: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    recordDate: {
      type: String,
      required: true,
    },
    airDate: {
      type: String,
      required: true,
    },
    synopsis: {
      type: String,
      required: true,
    },
    embed: {
      type: String,
      required: true,
    },
    credits: {
      type: [CreditSchema],
      required: false,
    },
    recordedAt: {
      type: String,
      required: false,
    },
  },
  { timestamps: true },
);

const Podcast = mongoose.model("podcast", PodcastSchema);

module.exports = Podcast;
