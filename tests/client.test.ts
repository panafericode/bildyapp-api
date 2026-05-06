import request from "supertest";
import { app } from "../src/app.js";
import { attachCompany, createUserAndToken } from "./helpers.js";

describe("Client endpoints", () => {
  it("creates and lists clients", async () => {
    const { token } = await createUserAndToken();
    await attachCompany(token!);

    const createRes = await request(app)
      .post("/api/client")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Client One",
        cif: "B12345001",
        email: "client1@test.com",
        phone: "900111222",
        address: {
          street: "Street",
          number: "10",
          postal: "28001",
          city: "Madrid",
          province: "Madrid"
        }
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.ok).toBe(true);

    const listRes = await request(app)
      .get("/api/client?page=1&limit=10&name=Client&sort=-createdAt")
      .set("Authorization", `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.pagination.totalItems).toBe(1);
  });

  it("archives and restores a client", async () => {
    const { token } = await createUserAndToken();
    await attachCompany(token!);

    const createRes = await request(app)
      .post("/api/client")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Archive Client",
        cif: "B12345002",
        email: "archive@test.com",
        phone: "900111223",
        address: {
          street: "Street",
          number: "11",
          postal: "28002",
          city: "Madrid",
          province: "Madrid"
        }
      });
    const clientId = createRes.body.data._id;

    const deleteRes = await request(app)
      .delete(`/api/client/${clientId}?soft=true`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const archivedRes = await request(app)
      .get("/api/client/archived")
      .set("Authorization", `Bearer ${token}`);
    expect(archivedRes.status).toBe(200);
    expect(archivedRes.body.data.length).toBe(1);

    const restoreRes = await request(app)
      .patch(`/api/client/${clientId}/restore`)
      .set("Authorization", `Bearer ${token}`);
    expect(restoreRes.status).toBe(200);
    expect(restoreRes.body.data.deleted).toBe(false);
  });
});
