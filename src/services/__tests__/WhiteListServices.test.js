jest.mock("../../models/whitelist");

const WhiteList = require("../../models/whitelist");
const { getAllEntries, createEntry, destroyEntry } = require("../WhiteListServices");

describe("WhiteListServices.getAllEntries", () => {
  it("getAllEntries: returns all whitelist entries", async () => {
    const entries = [
      { name: "Angie Nixon", email: "angie@example.com" },
      { name: "John Doe", email: "john@example.com" },
    ];
    WhiteList.find = jest.fn().mockResolvedValue(entries);

    const result = await getAllEntries();

    expect(WhiteList.find).toHaveBeenCalledWith();
    expect(result).toEqual(entries);
  });

  it("getAllEntries: propagates database errors", async () => {
    WhiteList.find = jest.fn().mockRejectedValue(new Error("db down"));

    await expect(getAllEntries()).rejects.toThrow("db down");
  });
});

describe("WhiteListServices.createEntry", () => {
  it("createEntry: upserts and returns an entry by email", async () => {
    const entry = { _id: "entry-1", name: "Angie Nixon", email: "angie@example.com" };
    WhiteList.findOneAndUpdate = jest.fn().mockResolvedValue(entry);

    const result = await createEntry("Angie Nixon", "angie@example.com");

    expect(WhiteList.findOneAndUpdate).toHaveBeenCalledWith(
      { email: "angie@example.com" },
      { $set: { name: "Angie Nixon", email: "angie@example.com" } },
      { new: true, upsert: true },
    );
    expect(result).toEqual(entry);
  });

  it("createEntry: propagates database errors", async () => {
    WhiteList.findOneAndUpdate = jest.fn().mockRejectedValue(new Error("db down"));

    await expect(createEntry("Angie Nixon", "angie@example.com")).rejects.toThrow("db down");
  });
});

describe("WhiteListServices.destroyEntry", () => {
  it("destroyEntry: deletes an entry by id", async () => {
    const deleteResult = { acknowledged: true, deletedCount: 1 };
    WhiteList.deleteOne = jest.fn().mockResolvedValue(deleteResult);

    const result = await destroyEntry("entry-1");

    expect(WhiteList.deleteOne).toHaveBeenCalledWith({ _id: "entry-1" });
    expect(result).toEqual(deleteResult);
  });

  it("destroyEntry: propagates database errors", async () => {
    WhiteList.deleteOne = jest.fn().mockRejectedValue(new Error("db down"));

    await expect(destroyEntry("entry-1")).rejects.toThrow("db down");
  });
});
