/** @type {import('jest').Config} */
const config = {
  projects: [
    {
      displayName: "backend",
      testEnvironment: "node",
      transform: {},
      setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
      testMatch: ["<rootDir>/backend/__Tests__/**/*.(spec|test).js"],
      moduleFileExtensions: ["js", "json"],
      collectCoverageFrom: [
        "backend/**/*.js",
        "!backend/migrations/**",
        "!**/node_modules/**",
        "!**/__Tests__/**",
        "!**/coverage/**",
      ],
      coverageDirectory: "coverage",
      verbose: true,
      testTimeout: 30000,
    },
    {
      displayName: "frontend",
      testEnvironment: "jsdom",
      extensionsToTreatAsEsm: [".jsx"],
      transform: {
        "^.+\\.(js|jsx)$": [
          "babel-jest",
          { configFile: "./babel.config.js" }
        ]
      },
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/frontend/src/$1",
        "\\.(css|less|scss|sass)$": "identity-obj-proxy"
      },
      transformIgnorePatterns: [
        "node_modules/(?!(jspdf|fflate)/)"
      ],
      setupFilesAfterEnv: [
        "<rootDir>/frontend/src/tests/setupTests.js",
        "<rootDir>/frontend/src/tests/setupUITests.js"
      ],
      testMatch: [
        "<rootDir>/frontend/src/tests/**/*.(spec|test).js?(x)",
        "<rootDir>/frontend/src/**/*.(spec|test).[jt]s?(x)",
        "<rootDir>/frontend/src/tests/unit/**/*.(spec|test).js?(x)",
      ],
      moduleFileExtensions: ["js", "jsx", "json"],
    }
  ]
};

export default config;
