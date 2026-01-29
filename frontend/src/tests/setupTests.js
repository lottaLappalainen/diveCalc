import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

process.env.VITE_BACKEND_URL = "http://localhost:3000";
process.env.VITE_API_URL = "http://localhost:3000/api";
