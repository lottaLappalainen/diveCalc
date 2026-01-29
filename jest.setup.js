// Global test setup
import { jest } from "@jest/globals";

// Make jest globally available
global.jest = jest;

// Add mock helpers for ES modules
global.mockModule = (modulePath, mockImplementation) => {
  jest.unstable_mockModule(modulePath, mockImplementation);
};
