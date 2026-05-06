import { config } from "../config/index.js";

const buildSlackMessage = ({
  timestamp,
  route,
  method,
  errorMessage,
  stackTrace
}: {
  timestamp: string;
  route: string;
  method: string;
  errorMessage: string;
  stackTrace: string;
}) => ({
  text: [
    "*5XX Error Detected*",
    `*timestamp:* ${timestamp}`,
    `*route:* ${route}`,
    `*method:* ${method}`,
    `*error message:* ${errorMessage}`,
    "*stack trace:*",
    "```",
    stackTrace || "No stack trace available",
    "```"
  ].join("\n")
});

export const slackService = {
  async send5xxLog({
    route,
    method,
    errorMessage,
    stackTrace
  }: {
    route: string;
    method: string;
    errorMessage: string;
    stackTrace: string;
  }) {
    if (!config.slackWebhookUrl) {
      return;
    }

    const payload = buildSlackMessage({
      timestamp: new Date().toISOString(),
      route,
      method,
      errorMessage,
      stackTrace
    });

    try {
      await fetch(config.slackWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      console.error("[slack-service] Failed to send webhook", error);
    }
  }
};
