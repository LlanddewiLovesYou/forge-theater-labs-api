const BackgroundPhoto = require("../models/backgroundphoto");
const { uploadFileToS3, deleteFileFromS3, withSignedImageUrl } = require("../util/s3");

const getAllBackgroundPhotos = async () => {
  return await BackgroundPhoto.find();
};

const createBackgroundPhoto = async (key, imageFile) => {
  let backgroundPhoto;

  const { imageUrl, imageKey } = await uploadFileToS3(
    imageFile.buffer,
    imageFile.mimetype,
    "/background-photos",
  );

  // backgroundPhoto = await BackgroundPhoto.create({ key, imageUrl, imageKey });
  backgroundPhoto = await BackgroundPhoto.findOneAndUpdate(
    { key: key },
    { $set: { key, imageUrl, imageKey } },
    { new: true, upsert: true },
  );
  console.log({ backgroundPhoto });

  const backgroundPhotoWithSignedUrl = await withSignedImageUrl(backgroundPhoto._doc);

  return backgroundPhotoWithSignedUrl;
};

const destroyBackgroundPhoto = async (id) => {
  return await BackgroundPhoto.deleteOne({ _id: id });
};

module.exports = {
  createBackgroundPhoto,
  getAllBackgroundPhotos,
  destroyBackgroundPhoto,
};
