import request from "supertest";
import { app } from "../src/app.js";
import { attachCompany, createClient, createUserAndToken } from "./helpers.js";

describe("Project endpoints", () => {
  it("creates and lists projects with filters", async () => {
    const { token } = await createUserAndToken();
    await attachCompany(token!);
    const client = await createClient(token!);

    const createRes = await request(app)
      .post("/api/project")
      .set("Authorization", `Bearer ${token}`)
      .send({
        client: client._id,
        name: "Renovation",
        projectCode: "REN-100",
        address: {
          street: "B",
          number: "2",
          postal: "28002",
          city: "Madrid",
          province: "Madrid"
        },
        email: "renovation@test.com",
        notes: "phase 1",
        active: true
      });
    expect(createRes.status).toBe(201);

    const listRes = await request(app)
      .get(`/api/project?page=1&limit=10&client=${client._id}&name=Reno&active=true&sort=-createdAt`)
      .set("Authorization", `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.pagination.totalItems).toBe(1);
  });

  it("archives and restores a project", async () => {
    const { token } = await createUserAndToken();
    await attachCompany(token!);
    const client = await createClient(token!);

    const createRes = await request(app)
      .post("/api/project")
      .set("Authorization", `Bearer ${token}`)
      .send({
        client: client._id,
        name: "Archive Project",
        projectCode: "ARCH-100",
        address: {
          street: "C",
          number: "3",
          postal: "28003",
          city: "Madrid",
          province: "Madrid"
        },
        email: "project@test.com",
        notes: "test",
        active: true
      });
    const projectId = createRes.body.data._id;

    const deleteRes = await request(app)
      .delete(`/api/project/${projectId}?soft=true`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const archivedRes = await request(app)
      .get("/api/project/archived")
      .set("Authorization", `Bearer ${token}`);
    expect(archivedRes.status).toBe(200);
    expect(archivedRes.body.data.length).toBe(1);

    const restoreRes = await request(app)
      .patch(`/api/project/${projectId}/restore`)
      .set("Authorization", `Bearer ${token}`);
    expect(restoreRes.status).toBe(200);
    expect(restoreRes.body.data.deleted).toBe(false);
  });
});
