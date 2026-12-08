// scripts/reset-bios.js
require("dotenv").config();
const mongoose = require("mongoose");
const Bio = require("../src/models/bio");

console.log("URI:", process.env.DATABASE_CONNECTION_STRING);

(async () => {
  await mongoose.connect(process.env.DATABASE_CONNECTION_STRING);
  const { deletedCount } = await Bio.deleteMany({});
  console.log(`Deleted ${deletedCount} bios`);
  await mongoose.disconnect();
})();
