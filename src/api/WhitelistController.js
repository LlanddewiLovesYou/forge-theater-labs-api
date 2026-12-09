const WhiteListService = require("../services/WhiteListServices");

const readWhitelist = async (req, res) => {
  try {
    const whitelist = await WhiteListService.getAllEntries();
    res.status(200).json(whitelist);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

const addEntryToWhitelist = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "'name' and 'email' are required" });
    }

    const newWhitelistEntry = await WhiteListService.createEntry(name, email);
    return res.status(200).json(newWhitelistEntry);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

const deleteEntryFromWhitelist = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedWhitelistEntry = await WhiteListService.destroyEntry(id);
    return res.status(200).json(deletedWhitelistEntry);
  } catch (error) {
    return res.status(500).send({ error: `Internal server error: ${error.message}` });
  }
};

module.exports = {
  addEntryToWhitelist,
  deleteEntryFromWhitelist,
  readWhitelist,
};
