// Mock axios.js globally 
jest.mock("../services/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

// Mock full i18n.js to prevent real initialization 
jest.mock("../i18n", () => ({
  __esModule: true,
  default: {},
}));