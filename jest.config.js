/** @type {import("jest").Config} */
export default {
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "node",
  extensionsToTreatAsEsm: [".ts"],
  moduleNameMapper: {
    "^\\.\\./src/(.+)\\.js$": "<rootDir>/src/$1.ts",
    "^\\.\\/helpers\\.js$": "<rootDir>/tests/helpers.ts",
    "^\\.\\/app\\.js$": "<rootDir>/src/app.ts",
    "^\\.\\/config/(.+)\\.js$": "<rootDir>/src/config/$1.ts",
    "^\\.\\/routes/(.+)\\.js$": "<rootDir>/src/routes/$1.ts",
    "^\\.\\/middleware/(.+)\\.js$": "<rootDir>/src/middleware/$1.ts",
    "^\\.\\/utils/(.+)\\.js$": "<rootDir>/src/utils/$1.ts",
    "^\\.\\/services/(.+)\\.js$": "<rootDir>/src/services/$1.ts",
    "^\\.\\/notification\\.service\\.js$": "<rootDir>/src/services/notification.service.ts",
    "^\\.\\./models/(.+)\\.js$": "<rootDir>/src/models/$1.ts",
    "^\\.\\./controllers/(.+)\\.js$": "<rootDir>/src/controllers/$1.ts",
    "^\\.\\./routes/(.+)\\.js$": "<rootDir>/src/routes/$1.ts",
    "^\\.\\./middleware/(.+)\\.js$": "<rootDir>/src/middleware/$1.ts",
    "^\\.\\./validators/(.+)\\.js$": "<rootDir>/src/validators/$1.ts",
    "^\\.\\./services/(.+)\\.js$": "<rootDir>/src/services/$1.ts",
    "^\\.\\./config/(.+)\\.js$": "<rootDir>/src/config/$1.ts",
    "^\\.\\./utils/(.+)\\.js$": "<rootDir>/src/utils/$1.ts"
  },
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/index.ts",
    "!src/docs/**/*.ts",
    "!src/services/socket.service.ts",
    "!src/services/slack.service.ts",
    "!src/middleware/upload.ts"
  ],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: "<rootDir>/tsconfig.jest.json"
      }
    ]
  }
};
