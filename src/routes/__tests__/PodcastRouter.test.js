jest.mock("../../api/PodcastController");

const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const JWT = require("jsonwebtoken");

const PodcastRouter = require("../PodcastRouter");
const { readPodcasts, addPodcast, deletePodcast } = require("../../api/PodcastController");

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/podcasts", PodcastRouter);
  return app;
};

const validAuthCookie = () => {
  const token = JWT.sign({ sub: "google-sub-123" }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  return [`token=${token}`];
};

describe("PodcastRouter integration", () => {
  const ok = async (req, res) => res.status(200).json({ id: req.params.id, body: req.body });

  it("PodcastRouter GET /podcasts: is public", async () => {
    readPodcasts.mockImplementation(async (req, res) => res.status(200).json([]));

    const response = await request(buildApp()).get("/podcasts");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("PodcastRouter POST /podcasts: returns 401 when no auth cookie is present", async () => {
    const response = await request(buildApp()).post("/podcasts").send({ title: "Pilot" });

    expect(response.status).toBe(401);
    expect(addPodcast).not.toHaveBeenCalled();
  });

  it("PodcastRouter POST /podcasts: delegates to addPodcast when auth is valid", async () => {
    addPodcast.mockImplementation(ok);

    const response = await request(buildApp())
      .post("/podcasts")
      .set("Cookie", validAuthCookie())
      .send({ title: "Pilot" });

    expect(response.status).toBe(200);
    expect(response.body.body).toEqual({ title: "Pilot" });
  });

  it("PodcastRouter DELETE /podcasts/:id: returns 401 when no auth cookie is present", async () => {
    const response = await request(buildApp()).delete("/podcasts/podcast-1");

    expect(response.status).toBe(401);
    expect(deletePodcast).not.toHaveBeenCalled();
  });

  it("PodcastRouter DELETE /podcasts/:id: delegates to deletePodcast when auth is valid", async () => {
    deletePodcast.mockImplementation(ok);

    const response = await request(buildApp())
      .delete("/podcasts/podcast-1")
      .set("Cookie", validAuthCookie());

    expect(response.status).toBe(200);
    expect(response.body.id).toBe("podcast-1");
  });
});
