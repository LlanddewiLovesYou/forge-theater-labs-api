const mongoose = require("mongoose");

const whiteListSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

const WhiteList = mongoose.model("whitelist", whiteListSchema);

module.exports = WhiteList;
