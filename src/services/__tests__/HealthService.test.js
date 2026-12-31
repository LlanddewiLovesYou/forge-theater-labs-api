const Health = require("../../models/health");
const { getHealthWrites, writeToHealthTable } = require("../HealthService");

describe("HealthService", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("getHealthWrites: returns every write", async () => {
    jest.spyOn(Health, "find").mockResolvedValue([{ message: "hi" }]);

    await expect(getHealthWrites()).resolves.toEqual([{ message: "hi" }]);
  });

  it("writeToHealthTable: saves and returns a new document", async () => {
    const save = jest.spyOn(Health.prototype, "save").mockResolvedValue();

    const result = await writeToHealthTable({ message: "hi" });

    expect(save).toHaveBeenCalledTimes(1);
    expect(result.message).toBe("hi");
  });

  it("writeToHealthTable: propagates save errors", async () => {
    jest.spyOn(Health.prototype, "save").mockRejectedValue(new Error("db down"));

    await expect(writeToHealthTable({ message: "hi" })).rejects.toThrow("db down");
  });
});
