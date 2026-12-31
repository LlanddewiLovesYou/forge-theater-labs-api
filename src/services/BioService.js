const Bio = require("../models/bio");
const { uploadFileToS3, deleteFileFromS3, withSignedImageUrl } = require("../util/s3");

const HEADSHOT_PLACEHOLDER_URL =
  "https://forge-theater-labs-dev.s3.us-east-2.amazonaws.com/bio-headshots/profile-icon-design-free-vector.jpg";

const uploadHeadshot = async (imageFile) => {
  return await uploadFileToS3(imageFile.buffer, imageFile.mimetype, "/bio-headshots");
};

// A failed image cleanup is logged but never blocks the bio change itself.
const deleteHeadshot = async (bio) => {
  if (!bio?.imageKey) return;

  try {
    await deleteFileFromS3(bio.imageKey);
  } catch (error) {
    console.error("Failed to delete bio image from S3:", error);
  }
};

const getAllBios = async (season) => {
  const bios = await withSignedImageUrl(await Bio.find());

  return season ? bios.filter((bio) => bio.season === season) : bios;
};

const createBio = async (bioData, imageFile) => {
  const image = imageFile
    ? await uploadHeadshot(imageFile)
    : { imageUrl: HEADSHOT_PLACEHOLDER_URL };
  const newBio = await Bio.create({ ...bioData, ...image });

  return await withSignedImageUrl(newBio._doc);
};

const updateBio = async (id, updates, imageFile) => {
  const finalUpdates = { ...updates };

  if (imageFile) {
    const existingBio = await Bio.findById(id);
    Object.assign(finalUpdates, await uploadHeadshot(imageFile));
    await deleteHeadshot(existingBio);
  }

  return await Bio.findOneAndUpdate({ _id: id }, { $set: finalUpdates }, { new: true });
};

const destroyBio = async (id) => {
  await deleteHeadshot(await Bio.findById(id));

  return await Bio.findOneAndDelete({ _id: id });
};

module.exports = {
  createBio,
  getAllBios,
  updateBio,
  destroyBio,
};
