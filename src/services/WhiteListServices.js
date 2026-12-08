const WhiteList = require("../models/whitelist");

const getAllEntries = async (req, res) => {
  return await WhiteList.find();
};

const createEntry = async (name, email) => {
  return await WhiteList.findOneAndUpdate(
    { email },
    { $set: { name, email } },
    { new: true, upsert: true },
  );
};

const destroyEntry = async (id) => {
  return await WhiteList.deleteOne({ _id: id });
};

module.exports = {
  createEntry,
  getAllEntries,
  destroyEntry,
};
