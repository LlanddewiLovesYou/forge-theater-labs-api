const Bio = require("../models/bio");
const { uploadFileToS3, deleteFileFromS3, withSignedImageUrl } = require("../util/s3");

const HEADSHOT_PLACEHOLDER_URL =
  "https://forge-theater-labs-dev.s3.us-east-2.amazonaws.com/bio-headshots/profile-icon-design-free-vector.jpg";

const insertBio = async (userData, imageFile) => {
  let newBio;

  if (imageFile) {
    const { imageUrl, imageKey } = await uploadFileToS3(
      imageFile.buffer,
      imageFile.mimetype,
      "/bio-headshots",
    );

    newBio = await Bio.create({ ...userData, imageUrl, imageKey });
  } else {
    newBio = await Bio.create({ ...userData, imageUrl: HEADSHOT_PLACEHOLDER_URL });
  }

  const newBioWithSignedUrl = await withSignedImageUrl(newBio._doc);

  return newBioWithSignedUrl;
};

const showAllBios = async () => {
  return await Bio.find();
};

const getBiosBySeason = async (seasonParam) => {
  const allBios = await Bio.find();

  const allBiosWithSignedImageUrl = await withSignedImageUrl(allBios);

  if (seasonParam) {
    return allBiosWithSignedImageUrl.filter((bio) => bio.season === seasonParam);
  }

  const latestSeason = allBiosWithSignedImageUrl.map((bio) => bio.season).sort((a, b) => b - a)[0];

  const bios = {};

  let currentSeason = 0;

  while (currentSeason <= latestSeason) {
    const currentSeasonBios = allBiosWithSignedImageUrl.filter(
      (bio) => bio.season === currentSeason.toString(),
    );
    bios[currentSeason] = currentSeasonBios;
    currentSeason++;
  }

  return bios;
};

const updateBioById = async (bioId, updates, imageFile) => {
  const finalUpdates = { ...updates };

  if (imageFile) {
    const existingBio = await Bio.findById(bioId);
    const uploadResult = await uploadFileToS3(
      imageFile.buffer,
      imageFile.mimetype,
      "/bio-headshots",
    );

    finalUpdates.imageUrl = uploadResult.imageUrl;
    finalUpdates.imageKey = uploadResult.imageKey;

    if (existingBio?.imageKey) {
      try {
        await deleteFileFromS3(existingBio.imageKey);
      } catch (error) {
        console.error("Failed to delete old bio image from S3:", error);
      }
    }
  }

  const updatedBio = await Bio.findOneAndUpdate(
    { _id: bioId },
    { $set: finalUpdates },
    { new: true },
  );

  return updatedBio;
};

const deleteBioById = async (bioId) => {
  const existingBio = await Bio.findById(bioId);

  if (existingBio?.imageKey) {
    try {
      await deleteFileFromS3(existingBio.imageKey);
    } catch (error) {
      console.error("Failed to delete bio image from S3:", error);
    }
  }

  const deletedBio = await Bio.findOneAndDelete({ _id: bioId });

  return deletedBio;
};

module.exports = { insertBio, getBiosBySeason, updateBioById, deleteBioById, showAllBios };
