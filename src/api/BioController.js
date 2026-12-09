const {
  insertBio,
  getBiosBySeason,
  updateBioById,
  deleteBioById,
  showAllBios,
} = require("../services/BioService");

const createBio = async (req, res) => {
  try {
    const userData = req.body;
    const imageFile = req.file;
    const newBio = await insertBio(userData, imageFile);

    return newBio;
  } catch (error) {
    console.error("Error creating bio:", error);
    res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
};

const getAllBios = async (req, res) => {
  try {
    const season = req.body.season;
    const bios = await getBiosBySeason(season);
    return bios;
  } catch (error) {
    console.error("Error getting all bios:", error);
    throw new Error("Failed to get bios");
  }
};

const updateBio = async (req, res) => {
  const bioId = req.params.id;
  const updates = req.body;
  const imageFile = req.file;

  const updatedBio = await updateBioById(bioId, updates, imageFile);
  return updatedBio;
};

const deleteBio = async (req, res) => {
  const bioId = req.params.id;

  const deletedBio = await deleteBioById(bioId);
  return deletedBio;
};

module.exports = {
  createBio,
  getAllBios,
  updateBio,
  deleteBio,
};
