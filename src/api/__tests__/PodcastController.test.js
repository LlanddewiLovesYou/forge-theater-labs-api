jest.mock("../../services/PodcastService");

const { readPodcasts, addPodcast, deletePodcast } = require("../PodcastController");
const PodcastService = require("../../services/PodcastService");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

const validPodcast = {
  episode: 1,
  season: 2,
  title: "Pilot",
  recordDate: "2026-01-01",
  airDate: "2026-01-08",
  synopsis: "The first one",
  embed: "<iframe></iframe>",
};

describe("PodcastController.readPodcasts", () => {
  it("readPodcasts: returns 200 with all podcasts", async () => {
    const res = mockRes();
    PodcastService.getAllPodcasts.mockResolvedValue([validPodcast]);

    await readPodcasts({}, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([validPodcast]);
  });

  it("readPodcasts: returns 500 when the service throws", async () => {
    const res = mockRes();
    PodcastService.getAllPodcasts.mockRejectedValue(new Error("db down"));

    await readPodcasts({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});

describe("PodcastController.addPodcast", () => {
  it("addPodcast: creates the podcast and returns 200", async () => {
    const res = mockRes();
    const created = { _id: "podcast-1", ...validPodcast };
    PodcastService.createPodcast.mockResolvedValue(created);

    await addPodcast({ body: validPodcast }, res);

    expect(PodcastService.createPodcast).toHaveBeenCalledWith(validPodcast);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(created);
  });

  it("addPodcast: accepts season 0", async () => {
    const res = mockRes();
    PodcastService.createPodcast.mockResolvedValue({});

    await addPodcast({ body: { ...validPodcast, season: 0 } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it.each(Object.keys(validPodcast))(
    "addPodcast: returns 400 when %s is missing",
    async (field) => {
      const res = mockRes();

      await addPodcast({ body: { ...validPodcast, [field]: undefined } }, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: "Missing parameters!" });
      expect(PodcastService.createPodcast).not.toHaveBeenCalled();
    },
  );

  it("addPodcast: returns 500 when the service throws", async () => {
    const res = mockRes();
    PodcastService.createPodcast.mockRejectedValue(new Error("db down"));

    await addPodcast({ body: validPodcast }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});

describe("PodcastController.deletePodcast", () => {
  it("deletePodcast: deletes by req.params.id and returns 200", async () => {
    const res = mockRes();
    PodcastService.destroyPodcast.mockResolvedValue({ deletedCount: 1 });

    await deletePodcast({ params: { id: "podcast-1" } }, res);

    expect(PodcastService.destroyPodcast).toHaveBeenCalledWith("podcast-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ deletedCount: 1 });
  });

  it("deletePodcast: returns 500 when the service throws", async () => {
    const res = mockRes();
    PodcastService.destroyPodcast.mockRejectedValue(new Error("db down"));

    await deletePodcast({ params: { id: "podcast-1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({ error: "Internal server error: db down" });
  });
});
