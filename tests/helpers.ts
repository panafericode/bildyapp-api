import request from "supertest";
import { app } from "../src/app.js";

export const createUserAndToken = async () => {
  const email = `test_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`;
  const password = "Password123";

  const registerRes = await request(app).post("/api/user/register").send({ email, password });
  const token = registerRes.body?.data?.accessToken as string | undefined;

  return { email, password, token };
};

export const attachCompany = async (token: string) =>
  request(app)
    .patch("/api/user/company")
    .set("Authorization", `Bearer ${token}`)
    .send({
      isFreelance: false,
      name: "Bildy Test SL",
      cif: `B${Math.floor(Math.random() * 100000000)
        .toString()
        .padStart(8, "0")}`,
      address: {
        street: "Gran Via",
        number: "1",
        postal: "28013",
        city: "Madrid",
        province: "Madrid"
      }
    });

export const createClient = async (token: string) => {
  const res = await request(app)
    .post("/api/client")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Client Test",
      cif: `B${Math.floor(Math.random() * 100000000)
        .toString()
        .padStart(8, "0")}`,
      email: "client@test.com",
      phone: "900111222",
      address: {
        street: "A",
        number: "1",
        postal: "28001",
        city: "Madrid",
        province: "Madrid"
      }
    });

  return res.body?.data as { _id: string };
};

export const createProject = async (token: string, clientId: string) => {
  const res = await request(app)
    .post("/api/project")
    .set("Authorization", `Bearer ${token}`)
    .send({
      client: clientId,
      name: "Project Test",
      projectCode: `PRJ-${Math.floor(Math.random() * 1000000)}`,
      address: {
        street: "B",
        number: "2",
        postal: "28002",
        city: "Madrid",
        province: "Madrid"
      },
      email: "project@test.com",
      notes: "test",
      active: true
    });

  return res.body?.data as { _id: string };
};
