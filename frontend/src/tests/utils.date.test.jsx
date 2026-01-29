import { jest } from "@jest/globals";
import {
  toDateTimeLocal,
  formatDate,
  formatTime,
  fromDateTimeLocal,
  toDateInput,
  fromDateInput,
  toYearMonthUTC,
  yearMonthToDateOnly,
} from "../utils/date";

describe("date.js utilities", () => {
  const FIXED_DATE_ISO = "2025-12-12T08:05:00.000Z";
  const FIXED_DATE_LOCAL = new Date(FIXED_DATE_ISO);

  describe("toDateTimeLocal", () => {
    test("converts ISO string to YYYY-MM-DDTHH:mm", () => {
      const result = toDateTimeLocal(FIXED_DATE_ISO);
      const d = new Date(FIXED_DATE_ISO);
      const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      expect(result).toBe(expected);
    });

    test("returns empty string if input is falsy", () => {
      expect(toDateTimeLocal(null)).toBe("");
      expect(toDateTimeLocal(undefined)).toBe("");
    });

    test("works with Date object input", () => {
      const d = FIXED_DATE_LOCAL;
      const result = toDateTimeLocal(d);
      const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      expect(result).toBe(expected);
    });
  });

  describe("formatDate", () => {
    test("formats date in default MM/DD/YYYY", () => {
      expect(formatDate(FIXED_DATE_ISO)).toBe("12/12/2025");
    });

    test("formats date in Finnish style", () => {
      expect(formatDate(FIXED_DATE_ISO, "fi")).toBe("12.12.2025");
    });

    test("returns original string if invalid date", () => {
      expect(formatDate("invalid")).toBe("invalid");
    });
  });

  describe("formatTime", () => {
    test("formats ISO UTC to local human-readable string", () => {
      const d = FIXED_DATE_LOCAL;
      const result = formatTime(FIXED_DATE_ISO);
      const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      expect(result).toBe(expected);
    });

    test("returns empty string for falsy input", () => {
      expect(formatTime(null)).toBe("");
      expect(formatTime(undefined)).toBe("");
    });
  });

    describe("fromDateTimeLocal", () => {
    test("converts YYYY-MM-DDTHH:mm to ISO string", () => {
        const input = "2025-12-12T08:05";
        const iso = fromDateTimeLocal(input);
        const d = new Date(input);
        const expectedISO = d.toISOString(); 
        expect(iso).toBe(expectedISO);
    });

    test("returns null for falsy input", () => {
        expect(fromDateTimeLocal(null)).toBeNull();
        expect(fromDateTimeLocal(undefined)).toBeNull();
    });
    });

  describe("toDateInput", () => {
    test("returns YYYY-MM-DD for ISO datetime string", () => {
      expect(toDateInput(FIXED_DATE_ISO)).toBe("2025-12-12");
    });

    test("returns same string if already YYYY-MM-DD", () => {
      expect(toDateInput("2025-12-12")).toBe("2025-12-12");
    });

    test("returns empty string for falsy input", () => {
      expect(toDateInput(null)).toBe("");
      expect(toDateInput(undefined)).toBe("");
    });
  });

  describe("fromDateInput", () => {
    test("returns same date string if provided", () => {
      expect(fromDateInput("2025-12-12")).toBe("2025-12-12");
    });

    test("returns null if input falsy", () => {
      expect(fromDateInput(null)).toBeNull();
      expect(fromDateInput(undefined)).toBeNull();
    });
  });

  describe("toYearMonthUTC", () => {
    test("returns year and month from ISO string", () => {
      const { birthYear, birthMonth } = toYearMonthUTC(FIXED_DATE_ISO);
      expect(birthYear).toBe("2025");
      expect(birthMonth).toBe("12");
    });

    test("returns empty strings for falsy input", () => {
      const { birthYear, birthMonth } = toYearMonthUTC(null);
      expect(birthYear).toBe("");
      expect(birthMonth).toBe("");
    });
  });

  describe("yearMonthToDateOnly", () => {
    test("joins year and month to YYYY-MM-01", () => {
      expect(yearMonthToDateOnly(2025, 12)).toBe("2025-12-01");
      expect(yearMonthToDateOnly("2025", "1")).toBe("2025-01-01");
    });

    test("returns null if year or month missing", () => {
      expect(yearMonthToDateOnly(null, 12)).toBeNull();
      expect(yearMonthToDateOnly(2025, null)).toBeNull();
      expect(yearMonthToDateOnly(null, null)).toBeNull();
    });
  });
});
