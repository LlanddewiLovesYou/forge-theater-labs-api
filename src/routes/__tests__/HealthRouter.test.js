jest.mock("../../services/HealthService");

const express = require("express");
const request = require("supertest");

const HealthRouter = require("../HealthRouter");
const { getHealthWrites, writeToHealthTable } = require("../../services/HealthService");

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use("/health", HealthRouter);
  return app;
};

describe("HealthRouter integration", () => {
  let consoleLogSpy;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it("HealthRouter GET /health/ping: returns ok without touching the database", async () => {
    const response = await request(buildApp()).get("/health/ping");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
    expect(getHealthWrites).not.toHaveBeenCalled();
  });

  it("HealthRouter GET /health: returns the stored writes", async () => {
    getHealthWrites.mockResolvedValue([{ message: "hi" }]);

    const response = await request(buildApp()).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ message: "hi" }]);
  });

  it("HealthRouter POST /health: stores the body and returns it", async () => {
    writeToHealthTable.mockResolvedValue({ _id: "health-1", message: "hi" });

    const response = await request(buildApp()).post("/health").send({ message: "hi" });

    expect(writeToHealthTable).toHaveBeenCalledWith({ message: "hi" });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ _id: "health-1", message: "hi" });
  });
});
