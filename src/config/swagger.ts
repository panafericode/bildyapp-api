import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "BildyApp API",
      version: "1.0.0",
      description: "REST API for user, client, project and delivery note management."
    },
    servers: [{ url: "/", description: "Current server" }]
  },
  apis: ["./src/docs/swagger.annotations.ts"]
};

export const swaggerSpec = swaggerJsdoc(options);
export { swaggerUi };
