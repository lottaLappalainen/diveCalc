import { parseDifficulty, normalizeAllowedHeights, isValidDiveCode, validateDives } from "../../src/utils/diveValidation";
import diveCodes from "../../src/data/divecodes_en.json";

describe("diveValidation utilities", () => {
  // Shared helpers
  const makeEmptyDive = () => ({
    id: `dive_${Math.random()}`,
    diveNumber: null,
    diveCode: "",
    diveHeight: "",
    diveDifficulty: "",
    diveDescription: "",
    diveGroups: "",
    diveDirections: "",
  });

  const getRuleDiveCount = (rule) => rule.dives;

  const baseCode = Object.keys(diveCodes)[0];

  // --------------------
  // parseDifficulty tests
  // --------------------
  describe("parseDifficulty", () => {
    test("should return null for null or undefined", () => {
      expect(parseDifficulty(null)).toBeNull();
      expect(parseDifficulty(undefined)).toBeNull();
    });

    test("should convert valid numeric strings to numbers", () => {
      expect(parseDifficulty("3.2")).toBe(3.2);
      expect(parseDifficulty(" 4 ")).toBe(4);
      expect(parseDifficulty(5)).toBe(5);
    });

    test("should return null for invalid numbers", () => {
      expect(parseDifficulty("abc")).toBeNull();
      expect(parseDifficulty("5a")).toBeNull();
      expect(parseDifficulty(NaN)).toBeNull();
    });
  });

  // ----------------------------
  // normalizeAllowedHeights tests
  // ----------------------------
  describe("normalizeAllowedHeights", () => {
    test("should return default heights if input is not an array", () => {
      expect(normalizeAllowedHeights(null)).toEqual([1, 3, 5, 10]);
      expect(normalizeAllowedHeights(undefined)).toEqual([1, 3, 5, 10]);
      expect(normalizeAllowedHeights(5)).toEqual([1, 3, 5, 10]);
    });

    test("should parse numeric strings with units to numbers", () => {
      expect(normalizeAllowedHeights(["1m", "3m", "5m"])).toEqual([1, 3, 5]);
      expect(normalizeAllowedHeights(["10.5m", "7.25"])).toEqual([10.5, 7.25]);
    });

    test("should keep non-numeric values unchanged", () => {
      expect(normalizeAllowedHeights(["X", "3m"])).toEqual(["X", 3]);
    });
  });

  // --------------------
  // isValidDiveCode tests
  // --------------------
  describe("isValidDiveCode", () => {
    const invalidCode = "99999";

    test("should return false for empty or null codes", () => {
      expect(isValidDiveCode("", null)).toBe(false);
      expect(isValidDiveCode(null, null)).toBe(false);
      expect(isValidDiveCode(undefined, null)).toBe(false);
    });

    test("should validate correct base codes from diveCodes", () => {
      expect(isValidDiveCode(baseCode, null)).toBe(true);
      expect(isValidDiveCode(`${baseCode}A`, null)).toBe(true);
      expect(isValidDiveCode(`${baseCode}D`, null)).toBe(true);
    });

    test("should reject codes with invalid letters", () => {
      expect(isValidDiveCode(`${baseCode}E`, null)).toBe(false);
      expect(isValidDiveCode(`${baseCode}Z`, null)).toBe(false);
    });

    test("should reject codes not in diveCodes", () => {
      expect(isValidDiveCode(invalidCode, null)).toBe(false);
      expect(isValidDiveCode(`${invalidCode}A`, null)).toBe(false);
    });

    test("should allow codes listed in allowed_dive_codes rule", () => {
      const rule = { allowed_dive_codes: ["X1", "Y2"] };
      expect(isValidDiveCode("X1", rule)).toBe(true);
      expect(isValidDiveCode("Y2", rule)).toBe(true);
      expect(isValidDiveCode("Z3", rule)).toBe(false);
    });

    test("should allow codes listed in allowed_special_dives blocks", () => {
      const rule = { allowed_special_dives: [{ codes: ["A1", "B2"] }] };
      expect(isValidDiveCode("A1", rule)).toBe(true);
      expect(isValidDiveCode("B2", rule)).toBe(true);
      expect(isValidDiveCode("C3", rule)).toBe(false);
    });

    test("should normalize input to uppercase before validation", () => {
      const rule = { allowed_dive_codes: ["X1"] };
      expect(isValidDiveCode("x1", rule)).toBe(true);
    });
  });

  // -----------------------
  // validateDives tests
  // -----------------------
  describe("validateDives", () => {
    test("returns true if rule is null", () => {
      expect(validateDives([], null, makeEmptyDive, getRuleDiveCount)).toBe(true);
    });

    // Required number of dives
    describe("required number of dives", () => {
      const rule = { dives: 3, allowed_heights: [1, 3, 5] };

      test("valid when dives array length meets rule", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 3 },
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 3 },
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 1 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("invalid when fewer dives than required", () => {
        const dives = [{ ...makeEmptyDive(), diveCode: baseCode, diveHeight: 3 }];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });

      test("invalid when a dive is missing diveCode", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 3 },
          { ...makeEmptyDive(), diveCode: "", diveHeight: 3 },
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 1 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });
    });

    // Valid dive codes
    describe("valid dive codes", () => {
      const rule = { dives: 2, allowed_heights: [1, 3, 5] };

      test("valid when all dive codes are in diveCodes", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 1 },
          { ...makeEmptyDive(), diveCode: `${baseCode}A`, diveHeight: 3 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("invalid when a dive code is not in diveCodes", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: "99999", diveHeight: 1 },
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 3 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });

      test("invalid when a dive code has an invalid letter", () => {
        const invalidLetter = `${baseCode}E`;
        const dives = [
          { ...makeEmptyDive(), diveCode: invalidLetter, diveHeight: 1 },
          { ...makeEmptyDive(), diveCode: baseCode, diveHeight: 3 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });
    });

    // Allowed heights
    describe("allowed heights", () => {
      const rule = { dives: 2, allowed_heights: [1, 3, 5] };
      const baseDive = { ...makeEmptyDive(), diveCode: baseCode };

      test("valid when all dives have allowed heights", () => {
        const dives = [
          { ...baseDive, diveHeight: 1 },
          { ...baseDive, diveHeight: 3 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("invalid when a dive height is not allowed", () => {
        const dives = [
          { ...baseDive, diveHeight: 1 },
          { ...baseDive, diveHeight: 7 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });

      test("invalid when a dive has non-numeric height", () => {
        const dives = [
          { ...baseDive, diveHeight: "abc" },
          { ...baseDive, diveHeight: 3 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });

      test("valid if height is string but numeric and allowed", () => {
        const dives = [
          { ...baseDive, diveHeight: "5" },
          { ...baseDive, diveHeight: "3" },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });
    });

    // Required dive groups
    describe("required dive groups", () => {
      const rule = { dives: 3, allowed_heights: [1, 3, 5], groups_required: 2 };

      test("valid when dives cover required number of groups", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: "101A", diveHeight: 1 }, // group 1
          { ...makeEmptyDive(), diveCode: "202A", diveHeight: 3 }, // group 2
          { ...makeEmptyDive(), diveCode: "101B", diveHeight: 5 }, // group 1 again
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("invalid when dives cover fewer groups than required", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: "101A", diveHeight: 1 },
          { ...makeEmptyDive(), diveCode: "101B", diveHeight: 3 },
          { ...makeEmptyDive(), diveCode: "101C", diveHeight: 5 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });

      test("valid with exact groups required", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: "101A", diveHeight: 1 },
          { ...makeEmptyDive(), diveCode: "202A", diveHeight: 3 },
          { ...makeEmptyDive(), diveCode: "303A", diveHeight: 5 },
        ];
        const customRule = { ...rule, groups_required: 3 };
        expect(validateDives(dives, customRule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("invalid if diveCode missing for group count", () => {
        const dives = [
          { ...makeEmptyDive(), diveCode: "", diveHeight: 1 },
          { ...makeEmptyDive(), diveCode: "202A", diveHeight: 3 },
          { ...makeEmptyDive(), diveCode: "303A", diveHeight: 5 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });
    });

    // Max difficulty (max_dd) validation
    describe("max_dd validation", () => {
    const baseDive = { diveCode: baseCode, diveHeight: 3, diveDifficulty: 0 };

    test("valid when all dive difficulties are below max_dd number", () => {
        const rule = { dives: 2, allowed_heights: [1, 3, 5], max_dd: 3.5 };
        const dives = [
        { ...baseDive, diveDifficulty: 3 },
        { ...baseDive, diveDifficulty: 2.5 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
    });

    test("invalid when a dive difficulty exceeds max_dd number", () => {
        const rule = { dives: 2, allowed_heights: [1, 3, 5], max_dd: 3.5 };
        const dives = [
        { ...baseDive, diveDifficulty: 3 },
        { ...baseDive, diveDifficulty: 4 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
    });

    test("valid when max_dd is an array and all dives below first element", () => {
        const rule = { dives: 2, allowed_heights: [1, 3, 5], max_dd: [4] };
        const dives = [
        { ...baseDive, diveDifficulty: 3 },
        { ...baseDive, diveDifficulty: 3.5 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
    });

    test("invalid when max_dd is an array and a dive exceeds first element", () => {
        const rule = { dives: 2, allowed_heights: [1, 3, 5], max_dd: [3] };
        const dives = [
        { ...baseDive, diveDifficulty: 2.5 },
        { ...baseDive, diveDifficulty: 3.5 },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
    });
    });

    // Duplicate dives validation
    describe("duplicate dives validation", () => {
      const baseDive = { ...makeEmptyDive(), diveHeight: 3, diveDifficulty: 2 };

      test("valid when duplicate_dives is 'True'", () => {
        const rule = { dives: 3, allowed_heights: [1,3,5], duplicate_dives: "True" };
        const dives = [
          { ...baseDive, diveCode: "101A" },
          { ...baseDive, diveCode: "101A" },
          { ...baseDive, diveCode: "101B" },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("invalid when duplicate_dives is 'False' and duplicate occurs", () => {
        const rule = { dives: 2, allowed_heights: [1,3,5], duplicate_dives: "False" };
        const dives = [
          { ...baseDive, diveCode: "101A" },
          { ...baseDive, diveCode: "101B" },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });

      test("valid when duplicate_dives is 'False' and different base codes", () => {
        const rule = { dives: 2, allowed_heights: [1,3,5], duplicate_dives: "False" };
        const dives = [
          { ...baseDive, diveCode: "101A" },
          { ...baseDive, diveCode: "202B" },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("valid when duplicate_dives is 'Position' and positions differ", () => {
        const rule = { dives: 2, allowed_heights: [1,3,5], duplicate_dives: "Position" };
        const dives = [
          { ...baseDive, diveCode: "101A" },
          { ...baseDive, diveCode: "101B" },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
      });

      test("invalid when duplicate_dives is 'Position' and same position repeats", () => {
        const rule = { dives: 2, allowed_heights: [1,3,5], duplicate_dives: "Position" };
        const dives = [
          { ...baseDive, diveCode: "101A" },
          { ...baseDive, diveCode: "101A" },
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });

      test("invalid when duplicate_dives is 'Position' and no letter repeats", () => {
        const rule = { dives: 2, allowed_heights: [1,3,5], duplicate_dives: "Position" };
        const dives = [
          { ...baseDive, diveCode: "101" }, 
          { ...baseDive, diveCode: "101" }, 
        ];
        expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
      });
    });

    // restricted rule validation
    describe("restricted (voluntary) rule validation — WA compliant", () => {
        const baseDive = { ...makeEmptyDive(), diveHeight: 3 };

        test("valid when voluntary (restricted) DD sum is below limit", () => {
            const rule = { dives: 4, allowed_heights: [1,3,5], restricted: { dives: 2, difficulty_limit_sum: 4.0 } };
            const dives = [
                { ...baseDive, diveCode: "101A", diveDifficulty: 1.8 }, 
                { ...baseDive, diveCode: "201A", diveDifficulty: 2.0 }, 
                { ...baseDive, diveCode: "103B", diveDifficulty: 2.5 },
                { ...baseDive, diveCode: "203C", diveDifficulty: 3.0 },
            ];
            expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
        });

        test("valid when voluntary DD sum equals the limit", () => {
            const rule = { dives: 4, allowed_heights: [1,3,5], restricted: { dives: 2, difficulty_limit_sum: 3.5 } };
            const dives = [
                { ...baseDive, diveCode: "101A", diveDifficulty: 1.5 },
                { ...baseDive, diveCode: "201A", diveDifficulty: 2.0 },
                { ...baseDive, diveCode: "103C", diveDifficulty: 2.5 },
                { ...baseDive, diveCode: "401B", diveDifficulty: 3.0 },
            ];
            expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
        });

        test("invalid when voluntary DD sum exceeds limit", () => {
            const rule = { dives: 4, allowed_heights: [1,3,5], restricted: { dives: 3, difficulty_limit_sum: 5.4 } };
            const dives = [
                { ...baseDive, diveCode: "101A", diveDifficulty: 2.0 },
                { ...baseDive, diveCode: "201A", diveDifficulty: 2.0 },
                { ...baseDive, diveCode: "301A", diveDifficulty: 2.0 }, 
                { ...baseDive, diveCode: "401B", diveDifficulty: 3.0 },
            ];
            expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
        });

        test("invalid when voluntary dives are NOT from different groups", () => {
            const rule = { dives: 3, allowed_heights: [1,3,5], restricted: { dives: 2, difficulty_limit_sum: 4.0 } };
            const dives = [
                { ...baseDive, diveCode: "101A", diveDifficulty: 1.8 },
                { ...baseDive, diveCode: "103B", diveDifficulty: 1.8 }, 
                { ...baseDive, diveCode: "201A", diveDifficulty: 2.5 },
            ];
            expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(false);
        });

        test("optional dives (after voluntary section) do NOT require unique groups", () => {
            const rule = { dives: 4, allowed_heights: [1,3,5], restricted: { dives: 2, difficulty_limit_sum: 4.0 } };
            const dives = [
                { ...baseDive, diveCode: "101A", diveDifficulty: 1.5 }, 
                { ...baseDive, diveCode: "201A", diveDifficulty: 2.0 },
                { ...baseDive, diveCode: "101B", diveDifficulty: 3.0 }, 
                { ...baseDive, diveCode: "101C", diveDifficulty: 3.2 }, 
            ];
            expect(validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)).toBe(true);
        });
    });

    // 3.1.1.5. 100a/b/c ja 200a/b/c sekä 010 TAI 020 sallittu
describe("allowed_special_dives: 100abc/200abc AND 010 or 020", () => {
    const baseDive = { ...makeEmptyDive(), diveHeight: 3, diveDifficulty: 1 };

    const rule = {
        dives: 5,
        allowed_heights: [1, 3, 5],
        allowed_special_dives: [
            { divecodes: ["100A", "100B", "100C"], rules: { mode: "and" } },
            { divecodes: ["200A", "200B", "200C"], rules: { mode: "and" } },
            { divecodes: ["010", "020"], rules: { mode: "one" } },
        ],
    };

    // --- Valid cases ---
    const validCases = [
        {
            desc: "none selected",
            dives: [
                { ...baseDive, diveCode: "101A" },
                { ...baseDive, diveCode: "201A" },
            ],
        },
        { desc: "only 100A", dives: [{ ...baseDive, diveCode: "100A" }] },
        { desc: "only 010", dives: [{ ...baseDive, diveCode: "010" }] },
        {
            desc: "100A and 200A",
            dives: [
                { ...baseDive, diveCode: "100A" },
                { ...baseDive, diveCode: "200A" },
            ],
        },
        {
            desc: "100B, 200C, and 020",
            dives: [
                { ...baseDive, diveCode: "100B" },
                { ...baseDive, diveCode: "200C" },
                { ...baseDive, diveCode: "020" },
            ],
        },
    ];

    for (const { desc, dives } of validCases) {
        test(`valid case: ${desc}`, () => {
            expect(
                validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)
            ).toBe(true);
        });
    }

    // --- Invalid cases ---
    const invalidCases = [
        {
            desc: "both 010 and 020 selected",
            dives: [
                { ...baseDive, diveCode: "010" },
                { ...baseDive, diveCode: "020" },
            ],
        },
    ];

    for (const { desc, dives } of invalidCases) {
        test(`invalid case: ${desc}`, () => {
            expect(
                validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)
            ).toBe(false);
        });
    }
});

describe("allowed_special_dives: 100abc OR 200abc AND 010 OR 020", () => {
    const baseDive = { ...makeEmptyDive(), diveHeight: 3, diveDifficulty: 1 };

    const rule = {
        dives: 5,
        allowed_heights: [1, 3, 5],
        allowed_special_dives: [
            {
                divecodes: [
                    "100A",
                    "100B",
                    "100C",
                    "200A",
                    "200B",
                    "200C",
                ],
                rules: { mode: "one" },
            },
            {
                divecodes: ["010", "020"],
                rules: { mode: "one" },
            },
        ],
    };

    const validCases = [
        {
            desc: "none selected",
            dives: [{ ...baseDive, diveCode: "101A" }],
        },
        { desc: "only 100A", dives: [{ ...baseDive, diveCode: "100A" }] },
        { desc: "only 200B", dives: [{ ...baseDive, diveCode: "200B" }] },
        { desc: "only 010", dives: [{ ...baseDive, diveCode: "010" }] },
        {
            desc: "100B and 020",
            dives: [
                { ...baseDive, diveCode: "100B" },
                { ...baseDive, diveCode: "020" },
            ],
        },
        {
            desc: "200B and 010",
            dives: [
                { ...baseDive, diveCode: "200B" },
                { ...baseDive, diveCode: "010" },
            ],
        },
    ];

    validCases.forEach(({ desc, dives }) => {
        test(`valid case: ${desc}`, () => {
            expect(
                validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)
            ).toBe(true);
        });
    });

    const invalidCases = [
        {
            desc: "100A and 200A",
            dives: [
                { ...baseDive, diveCode: "100A" },
                { ...baseDive, diveCode: "200A" },
            ],
        },
        {
            desc: "100A and 200A and 010",
            dives: [
                { ...baseDive, diveCode: "100A" },
                { ...baseDive, diveCode: "200A" },
                { ...baseDive, diveCode: "010" },
            ],
        },
        {
            desc: "010 and 020",
            dives: [
                { ...baseDive, diveCode: "010" },
                { ...baseDive, diveCode: "020" },
            ],
        },
    ];

    invalidCases.forEach(({ desc, dives }) => {
        test(`invalid case: ${desc}`, () => {
            expect(
                validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)
            ).toBe(false);
        });
    });
});

describe("allowed_special_dives: only one of 100abc, 200abc, 010, 020", () => {
    const baseDive = { ...makeEmptyDive(), diveHeight: 3, diveDifficulty: 1 };

    const rule = {
        dives: 5,
        allowed_heights: [1, 3, 5],
        allowed_special_dives: [
            {
                divecodes: [
                    "100A",
                    "100B",
                    "100C",
                    "200A",
                    "200B",
                    "200C",
                    "010",
                    "020",
                ],
                rules: { mode: "one" },
            },
        ],
    };

    const validCases = [
        {
            desc: "none selected",
            dives: [{ ...baseDive, diveCode: "301A" }],
        },
        { desc: "only 200C", dives: [{ ...baseDive, diveCode: "200C" }] },
    ];

    validCases.forEach(({ desc, dives }) => {
        test(`valid case: ${desc}`, () => {
            expect(
                validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)
            ).toBe(true);
        });
    });

    const invalidCases = [
        {
            desc: "100A and 200B",
            dives: [
                { ...baseDive, diveCode: "100A" },
                { ...baseDive, diveCode: "200B" },
            ],
        },
        {
            desc: "100A, 200C, 010",
            dives: [
                { ...baseDive, diveCode: "100A" },
                { ...baseDive, diveCode: "200C" },
                { ...baseDive, diveCode: "010" },
            ],
        },
    ];

    invalidCases.forEach(({ desc, dives }) => {
        test(`invalid case: ${desc}`, () => {
            expect(
                validateDives(dives, rule, makeEmptyDive, getRuleDiveCount)
            ).toBe(false);
        });
    });
});
  });
});