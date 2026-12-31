// scripts/reset-bios.js
require("dotenv").config();
const mongoose = require("mongoose");
const Bio = require("../src/models/bio");

(async () => {
  await mongoose.connect(process.env.DATABASE_CONNECTION_STRING);
  const { deletedCount } = await Bio.deleteMany({});
  console.log(`Deleted ${deletedCount} bios`);
  const { createdBios } = await Bio.create([{}]);
  await mongoose.disconnect();
})();
