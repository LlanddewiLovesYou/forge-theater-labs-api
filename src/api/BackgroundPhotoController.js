const BackgroundPhotoService = require("../services/BackgroundPhotoService");

const readBackgroundPhotos = async (req, res) => {
  try {
    const backgroundPhotos = await BackgroundPhotoService.getAllBackgroundPhotos();
    res.status(200).json(backgroundPhotos);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

const addBackgroundPhoto = async (req, res) => {
  try {
    const { key } = req.body;
    const imageFile = req.file;

    if (!key || !imageFile) {
      return res.status(400).json({ error: "'key' and 'imageFile' are required" });
    }

    const newBackgroundPhoto = await BackgroundPhotoService.createBackgroundPhoto(key, imageFile);
    return res.status(200).json(newBackgroundPhoto);
  } catch (error) {
    console.error(error.stack);
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

const deleteBackgroundPhoto = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedBackgroundPhoto = await BackgroundPhotoService.destroyBackgroundPhoto(id);
    return res.status(200).json(deletedBackgroundPhoto);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

module.exports = {
  addBackgroundPhoto,
  deleteBackgroundPhoto,
  readBackgroundPhotos,
};
