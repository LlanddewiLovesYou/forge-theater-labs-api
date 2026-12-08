jest.mock("../../services/WhiteListServices");

const {
  readWhitelist,
  addEntryToWhitelist,
  deleteEntryFromWhitelist,
} = require("../WhitelistController");
const WhiteListService = require("../../services/WhiteListServices");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

describe("WhitelistController.readWhitelist", () => {
  it("readWhitelist: returns 200 with all whitelist entries", async () => {
    const req = {};
    const res = mockRes();
    const entries = [{ name: "Angie Nixon", email: "angie@example.com" }];
    WhiteListService.getAllEntries.mockResolvedValue(entries);

    await readWhitelist(req, res);

    expect(WhiteListService.getAllEntries).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(entries);
  });

  it("readWhitelist: returns 500 with interpolated message when service throws", async () => {
    const req = {};
    const res = mockRes();
    WhiteListService.getAllEntries.mockRejectedValue(new Error("db down"));

    await readWhitelist(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});

describe("WhitelistController.addEntryToWhitelist", () => {
  it("addEntryToWhitelist: returns 400 when name or email is missing", async () => {
    const req = { body: { name: "Angie Nixon" } };
    const res = mockRes();

    await addEntryToWhitelist(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "'name' and 'email' are required" });
    expect(WhiteListService.createEntry).not.toHaveBeenCalled();
  });

  it("addEntryToWhitelist: returns 200 with the created/updated entry", async () => {
    const req = { body: { name: "Angie Nixon", email: "angie@example.com" } };
    const res = mockRes();
    const entry = { _id: "entry-1", name: "Angie Nixon", email: "angie@example.com" };
    WhiteListService.createEntry.mockResolvedValue(entry);

    await addEntryToWhitelist(req, res);

    expect(WhiteListService.createEntry).toHaveBeenCalledWith("Angie Nixon", "angie@example.com");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(entry);
  });

  it("addEntryToWhitelist: returns 500 with interpolated message when service throws", async () => {
    const req = { body: { name: "Angie Nixon", email: "angie@example.com" } };
    const res = mockRes();
    WhiteListService.createEntry.mockRejectedValue(new Error("db down"));

    await addEntryToWhitelist(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});

describe("WhitelistController.deleteEntryFromWhitelist", () => {
  it("deleteEntryFromWhitelist: returns 200 with the deletion result", async () => {
    const req = { params: { id: "entry-1" } };
    const res = mockRes();
    const deleteResult = { acknowledged: true, deletedCount: 1 };
    WhiteListService.destroyEntry.mockResolvedValue(deleteResult);

    await deleteEntryFromWhitelist(req, res);

    expect(WhiteListService.destroyEntry).toHaveBeenCalledWith("entry-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(deleteResult);
  });

  it("deleteEntryFromWhitelist: returns 500 with interpolated message when service throws", async () => {
    const req = { params: { id: "entry-1" } };
    const res = mockRes();
    WhiteListService.destroyEntry.mockRejectedValue(new Error("db down"));

    await deleteEntryFromWhitelist(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});
