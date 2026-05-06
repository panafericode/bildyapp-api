import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 3000),
  mongoUri: process.env.MONGO_URI || "",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "access_secret_dev",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "refresh_secret_dev",
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
  gmailSmtpUser: process.env.GMAIL_SMTP_USER || "",
  gmailAppPassword: process.env.GMAIL_APP_PASSWORD || "",
  gmailTo: process.env.GMAIL_TO || "",
  slackWebhookUrl: process.env.SLACK_WEBHOOK_URL || ""
};
