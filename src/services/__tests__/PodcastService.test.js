jest.mock("../../models/podcast");

const Podcast = require("../../models/podcast");
const { getAllPodcasts, createPodcast, destroyPodcast } = require("../PodcastService");

describe("PodcastService", () => {
  let consoleLogSpy;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it("getAllPodcasts: returns every podcast", async () => {
    Podcast.find = jest.fn().mockResolvedValue([{ title: "Pilot" }]);

    await expect(getAllPodcasts()).resolves.toEqual([{ title: "Pilot" }]);
    expect(Podcast.find).toHaveBeenCalledWith();
  });

  it("createPodcast: upserts by recordDate and title, ignoring unknown fields", async () => {
    const podcast = {
      episode: 1,
      season: 0,
      title: "Pilot",
      recordDate: "2026-01-01",
      airDate: "2026-01-08",
      synopsis: "The first one",
      embed: "<iframe></iframe>",
      credits: [{ label: "Host", credit: "Jane" }],
      recordedAt: "Studio A",
    };
    const saved = { _id: "podcast-1", ...podcast };
    Podcast.findOneAndUpdate = jest.fn().mockResolvedValue(saved);

    const result = await createPodcast({ ...podcast, unknown: "ignored" });

    expect(Podcast.findOneAndUpdate).toHaveBeenCalledWith(
      { recordDate: "2026-01-01", title: "Pilot" },
      { $set: podcast },
      { new: true, upsert: true },
    );
    expect(result).toEqual(saved);
  });

  it("destroyPodcast: deletes the podcast matching the id", async () => {
    Podcast.deleteOne = jest.fn().mockResolvedValue({ deletedCount: 1 });

    await expect(destroyPodcast("podcast-1")).resolves.toEqual({ deletedCount: 1 });
    expect(Podcast.deleteOne).toHaveBeenCalledWith({ _id: "podcast-1" });
  });
});
