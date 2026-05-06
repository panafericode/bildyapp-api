import request from "supertest";
import { app } from "../src/app.js";
import { attachCompany, createClient, createProject, createUserAndToken } from "./helpers.js";

describe("DeliveryNote endpoints", () => {
  it("creates and lists delivery notes", async () => {
    const { token } = await createUserAndToken();
    await attachCompany(token!);
    const client = await createClient(token!);
    const project = await createProject(token!, client._id);

    const createRes = await request(app)
      .post("/api/deliverynote")
      .set("Authorization", `Bearer ${token}`)
      .send({
        project: project._id,
        format: "hours",
        description: "Work done",
        workDate: new Date().toISOString(),
        hours: 8,
        workers: [{ name: "Worker 1", hours: 8 }]
      });
    expect(createRes.status).toBe(201);

    const listRes = await request(app)
      .get(
        `/api/deliverynote?page=1&limit=10&project=${project._id}&client=${client._id}&format=hours&signed=false`
      )
      .set("Authorization", `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.pagination.totalItems).toBe(1);
  });

  it("signs a delivery note and returns PDF stream", async () => {
    const { token } = await createUserAndToken();
    await attachCompany(token!);
    const client = await createClient(token!);
    const project = await createProject(token!, client._id);

    const createRes = await request(app)
      .post("/api/deliverynote")
      .set("Authorization", `Bearer ${token}`)
      .send({
        project: project._id,
        format: "material",
        description: "Material delivered",
        workDate: new Date().toISOString(),
        material: "Cable",
        quantity: 10,
        unit: "m"
      });
    const noteId = createRes.body.data._id;

    const signRes = await request(app)
      .patch(`/api/deliverynote/${noteId}/sign`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        signatureData:
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0WQAAAAASUVORK5CYII="
      });

    expect(signRes.status).toBe(200);
    expect(signRes.body.data.signed).toBe(true);
    expect(signRes.body.data.pdfPath).toContain("uploads/pdfs/deliverynote-");

    const pdfRes = await request(app)
      .get(`/api/deliverynote/pdf/${noteId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers["content-type"]).toContain("application/pdf");
  });
});
