const BioService = require("../services/BioService");

const readBios = async (req, res) => {
  try {
    const bios = await BioService.getAllBios(req.body.season);
    return res.status(200).json(bios);
  } catch (error) {
    console.error("Error getting bios:", error);
    return res.status(500).json({ error: "Internal server error: Failed to get bios" });
  }
};

const addBio = async (req, res) => {
  try {
    const { name, copy, season, category } = req.body;

    if (!name || !copy || !season || !category) {
      return res.status(400).json({ error: "Name, copy, season, and category are required" });
    }

    const newBio = await BioService.createBio(req.body, req.file);
    return res.status(201).json(newBio);
  } catch (error) {
    console.error("Error creating bio:", error);
    return res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
};

const updateBio = async (req, res) => {
  try {
    const id = req.params.id;
    const updatedBio = await BioService.updateBio(id, req.body, req.file);
    return res.status(200).json(updatedBio);
  } catch (error) {
    console.error("Error updating bio:", error);
    return res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
};

const deleteBio = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedBio = await BioService.destroyBio(id);
    return res.status(200).json(deletedBio);
  } catch (error) {
    console.error("Error deleting bio:", error);
    return res.status(500).json({ error: `Internal server error: ${error.message}` });
  }
};

module.exports = {
  addBio,
  deleteBio,
  readBios,
  updateBio,
};
