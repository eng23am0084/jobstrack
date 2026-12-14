const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const Application = require("../src/models/Application");

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

async function seed(count = 1) {
  return Application.create(
    Array.from({ length: count }, (_, index) => ({
      company: `Company ${index + 1}`,
      role: `Developer ${index + 1}`,
      status: index % 2 ? "Interview" : "Applied",
      location: "Remote",
      salary: 50000 + index,
      appliedDate: new Date(2026, 0, index + 1),
    }))
  );
}

test("health endpoint works", async () => {
  const response = await request(app).get("/api/health");
  expect(response.status).toBe(200);
  expect(response.body.status).toBe("ok");
});

test("creates an application and returns 201", async () => {
  const response = await request(app).post("/api/applications").send({
    company: "Acme",
    role: "Backend Engineer",
  });
  expect(response.status).toBe(201);
  expect(response.body.data.company).toBe("Acme");
  expect(response.body.data.status).toBe("Applied");
});

test("applies model defaults", async () => {
  const response = await request(app).post("/api/applications").send({
    company: "Acme",
    role: "Engineer",
  });
  expect(response.body.data.status).toBe("Applied");
  expect(response.body.data.appliedDate).toBeTruthy();
  expect(response.body.data.location).toBe("");
  expect(response.body.data.notes).toBe("");
});

test("rejects missing required fields with field details", async () => {
  const response = await request(app).post("/api/applications").send({});
  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
  expect(response.body.details.map((detail) => detail.field)).toEqual(
    expect.arrayContaining(["company", "role"])
  );
});

test("rejects invalid status", async () => {
  const response = await request(app).post("/api/applications").send({
    company: "Acme",
    role: "Engineer",
    status: "Hired",
  });
  expect(response.status).toBe(400);
});

test("rejects bad job URL", async () => {
  const response = await request(app).post("/api/applications").send({
    company: "Acme",
    role: "Engineer",
    jobUrl: "ftp://example.com/job",
  });
  expect(response.status).toBe(400);
  expect(response.body.details[0].field).toBe("jobUrl");
});

test("rejects negative salary", async () => {
  const response = await request(app).post("/api/applications").send({
    company: "Acme",
    role: "Engineer",
    salary: -1,
  });
  expect(response.status).toBe(400);
  expect(response.body.details[0].field).toBe("salary");
});

test("accepts an optional follow-up date", async () => {
  const response = await request(app).post("/api/applications").send({
    company: "Future Labs",
    role: "Engineer",
    followUpDate: "2027-01-15",
  });
  expect(response.status).toBe(201);
  expect(response.body.data.followUpDate).toBeTruthy();
  expect(new Date(response.body.data.followUpDate).toISOString().startsWith("2027-01-15")).toBe(true);
});

test("allows follow-up date to be cleared", async () => {
  const [application] = await Application.create([
    {
      company: "Clear Labs",
      role: "Engineer",
      followUpDate: "2027-02-15",
    },
  ]);
  const response = await request(app)
    .put(`/api/applications/${application._id}`)
    .send({ followUpDate: null });
  expect(response.status).toBe(200);
  expect(response.body.data.followUpDate).toBeFalsy();
});

test("ignores unknown request fields", async () => {
  const response = await request(app).post("/api/applications").send({
    company: "Acme",
    role: "Engineer",
    isAdmin: true,
  });
  expect(response.status).toBe(201);
  expect(response.body.data.isAdmin).toBeUndefined();
});

test("lists applications and pagination information", async () => {
  await seed(3);
  const response = await request(app).get("/api/applications?page=1&limit=2");
  expect(response.status).toBe(200);
  expect(response.body.data).toHaveLength(2);
  expect(response.body.pagination).toEqual({
    page: 1,
    limit: 2,
    total: 3,
    pages: 2,
  });
});

test("filters by status", async () => {
  await seed(3);
  const response = await request(app).get("/api/applications?status=Interview");
  expect(response.status).toBe(200);
  expect(response.body.data).toHaveLength(1);
  expect(response.body.data[0].status).toBe("Interview");
});

test("searches company and role without regex injection", async () => {
  await Application.create([
    { company: "Dot.*Labs", role: "Engineer" },
    { company: "Other", role: "QA Specialist" },
  ]);
  const response = await request(app).get("/api/applications?q=dot.*");
  expect(response.status).toBe(200);
  expect(response.body.data).toHaveLength(1);
  expect(response.body.data[0].company).toBe("Dot.*Labs");
});

test("limits and sorts applications", async () => {
  await seed(5);
  const response = await request(app).get("/api/applications?limit=100&sort=company");
  expect(response.status).toBe(200);
  expect(response.body.data).toHaveLength(5);
  expect(response.body.data[0].company).toBe("Company 1");
});

test("caps pagination limit at 100", async () => {
  await seed(3);
  const response = await request(app).get("/api/applications?limit=500");
  expect(response.body.pagination.limit).toBe(100);
});

test("gets one application", async () => {
  const [application] = await seed();
  const response = await request(app).get(`/api/applications/${application._id}`);
  expect(response.status).toBe(200);
  expect(response.body.data.company).toBe("Company 1");
});

test("returns 404 for a missing application", async () => {
  const id = new mongoose.Types.ObjectId();
  const response = await request(app).get(`/api/applications/${id}`);
  expect(response.status).toBe(404);
});

test("updates an application partially", async () => {
  const [application] = await seed();
  const response = await request(app)
    .put(`/api/applications/${application._id}`)
    .send({ status: "Offer" });
  expect(response.status).toBe(200);
  expect(response.body.data.status).toBe("Offer");
  expect(response.body.data.company).toBe("Company 1");
});

test("validates updates", async () => {
  const [application] = await seed();
  const response = await request(app)
    .put(`/api/applications/${application._id}`)
    .send({ status: "Invalid", salary: -5 });
  expect(response.status).toBe(400);
});

test("deletes an application", async () => {
  const [application] = await seed();
  const response = await request(app).delete(`/api/applications/${application._id}`);
  expect(response.status).toBe(200);
  expect(await Application.findById(application._id)).toBeNull();
});

test("returns status counts including zeros", async () => {
  await seed(3);
  const response = await request(app).get("/api/applications/stats");
  expect(response.status).toBe(200);
  expect(response.body.data.total).toBe(3);
  expect(response.body.data.Wishlist).toBe(0);
  expect(response.body.data.Applied).toBe(2);
  expect(response.body.data.Interview).toBe(1);
});

test("rejects invalid ids", async () => {
  for (const method of ["get", "put", "delete"]) {
    const response = await request(app)[method]("/api/applications/not-an-id");
    expect(response.status).toBe(400);
  }
});

test("rejects malformed JSON", async () => {
  const response = await request(app)
    .post("/api/applications")
    .set("Content-Type", "application/json")
    .send('{"company":');
  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Malformed JSON");
});

test("returns JSON 404 for unknown routes", async () => {
  const response = await request(app).get("/api/does-not-exist");
  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
});
