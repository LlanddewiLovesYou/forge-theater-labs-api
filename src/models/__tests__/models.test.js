const mongoose = require("mongoose");
const { connectDb, models } = require("../index");
const User = require("../user");
const Podcast = require("../podcast");
const BackgroundPhoto = require("../backgroundphoto");
const Health = require("../health");

const missingFields = (doc) => Object.keys(doc.validateSync()?.errors ?? {}).sort();

describe("models", () => {
  it("connectDb: connects using DATABASE_CONNECTION_STRING", async () => {
    const original = process.env.DATABASE_CONNECTION_STRING;
    process.env.DATABASE_CONNECTION_STRING = "mongodb://test-host/db";
    const connect = jest.spyOn(mongoose, "connect").mockResolvedValue("connected");

    try {
      await expect(connectDb()).resolves.toBe("connected");
      expect(connect).toHaveBeenCalledWith("mongodb://test-host/db");
    } finally {
      connect.mockRestore();
      if (original === undefined) delete process.env.DATABASE_CONNECTION_STRING;
      else process.env.DATABASE_CONNECTION_STRING = original;
    }
  });

  it("models: exposes the User model", () => {
    expect(models.User).toBe(User);
  });

  it("Podcast: requires its core fields but not credits or recordedAt", () => {
    expect(missingFields(new Podcast({}))).toEqual([
      "airDate",
      "embed",
      "episode",
      "recordDate",
      "season",
      "synopsis",
      "title",
    ]);
  });

  it("Podcast: requires a label and a credit on each credits entry", () => {
    const fields = missingFields(new Podcast({ credits: [{}] }));

    expect(fields).toEqual(expect.arrayContaining(["credits.0.credit", "credits.0.label"]));
  });

  it("BackgroundPhoto: requires key, imageKey and imageUrl", () => {
    expect(missingFields(new BackgroundPhoto({}))).toEqual(["imageKey", "imageUrl", "key"]);
  });

  it("Health: requires a message", () => {
    expect(missingFields(new Health({}))).toEqual(["message"]);
  });
});
