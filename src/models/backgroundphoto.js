const mongoose = require("mongoose");

const BackgroundPhotoSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
    },
    imageKey: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

const BackgroundPhoto = mongoose.model("backgroundphoto", BackgroundPhotoSchema);

module.exports = BackgroundPhoto;
