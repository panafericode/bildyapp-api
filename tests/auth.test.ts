import request from "supertest";
import { app } from "../src/app.js";
import { attachCompany } from "./helpers.js";

describe("Auth endpoints", () => {
  it("registers and returns tokens", async () => {
    const res = await request(app).post("/api/user/register").send({
      email: "auth_register@example.com",
      password: "Password123"
    });

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();
  });

  it("logs in an existing user", async () => {
    const email = "auth_login@example.com";
    const password = "Password123";

    await request(app).post("/api/user/register").send({ email, password });
    const res = await request(app).post("/api/user/login").send({ email, password });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
  });

  it("blocks /api/user without token", async () => {
    const res = await request(app).get("/api/user");
    expect(res.status).toBe(401);
    expect(res.body.ok).toBe(false);
  });

  it("updates profile, refreshes session and logs out", async () => {
    const email = "auth_update@example.com";
    const password = "Password123";
    const registerRes = await request(app).post("/api/user/register").send({ email, password });
    const accessToken = registerRes.body.data.accessToken;
    const refreshToken = registerRes.body.data.refreshToken;

    const updateRes = await request(app)
      .put("/api/user/register")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        name: "Fernando",
        lastName: "Alonso",
        nif: "12345678A",
        address: {
          street: "Street",
          number: "1",
          postal: "28001",
          city: "Madrid",
          province: "Madrid"
        }
      });
    expect(updateRes.status).toBe(200);

    const refreshRes = await request(app).post("/api/user/refresh").send({ refreshToken });
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();

    const logoutRes = await request(app)
      .post("/api/user/logout")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(logoutRes.status).toBe(200);
  });

  it("supports company creation, invite and password change", async () => {
    const email = "auth_company@example.com";
    const password = "Password123";
    const registerRes = await request(app).post("/api/user/register").send({ email, password });
    const accessToken = registerRes.body.data.accessToken;

    const companyRes = await attachCompany(accessToken);
    expect(companyRes.status).toBe(200);

    const inviteRes = await request(app)
      .post("/api/user/invite")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        email: "guest_company@example.com",
        password: "Password123",
        name: "Guest",
        lastName: "User",
        nif: "87654321B"
      });
    expect(inviteRes.status).toBe(201);

    const changePasswordRes = await request(app)
      .put("/api/user/password")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        currentPassword: password,
        newPassword: "Password456"
      });
    expect(changePasswordRes.status).toBe(200);
  });

  it("validates email code and sends test email", async () => {
    const email = "auth_validate@example.com";
    const password = "Password123";
    const registerRes = await request(app).post("/api/user/register").send({ email, password });
    const accessToken = registerRes.body.data.accessToken;
    const userId = registerRes.body.data.user.id;

    const meRes = await request(app)
      .get("/api/user")
      .set("Authorization", `Bearer ${accessToken}`);
    const verificationCode =
      meRes.body.data._id === userId ? meRes.body.data.verificationCode : null;

    const validationRes = await request(app)
      .put("/api/user/validation")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ code: verificationCode });
    expect(validationRes.status).toBe(200);

    const companyRes = await attachCompany(accessToken);
    expect(companyRes.status).toBe(200);

    const testEmailRes = await request(app)
      .post("/api/user/test-email")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(testEmailRes.status).toBe(200);
  });
});
