import diveCodes from "../data/divecodes_en.json";

// Parses a dive difficulty value from any input, returns a number if valid or null if invalid.
// Used in DiveForm to safely convert user-entered difficulty strings into numeric values.
export function parseDifficulty(value) {
  if (value === null || value === undefined) return null;
  const n = Number(String(value).trim());
  return Number.isFinite(n) ? n : null;
}

// Normalizes the allowed dive heights from the rule. Converts strings like "5m" to numbers.
// If no heights are provided, defaults to [1, 3, 5, 10].
// Used in DiveForm to determine valid heights for dives and for auto-filling heights when only one is allowed.
export function normalizeAllowedHeights(allowed_heights) {
  if (!Array.isArray(allowed_heights)) return [1, 3, 5, 10];
  return allowed_heights.map((h) => {
    const num = parseFloat(String(h).replace(/[^\d.]/g, ""));
    return Number.isFinite(num) ? num : h;
  });
}

// Validates if a given dive code is allowed based on the current rule and diveCodes data.
// Checks for general validity, special allowed codes, and optional letter suffixes (A-D).
// Used in DiveForm to validate user-entered dive codes and to determine if a dive can be auto-assigned a difficulty.
export function isValidDiveCode(code, rule) {
  if (!code) return false;
  const normalized = String(code).trim().toUpperCase();

  if (rule?.allowed_dive_codes?.length) {
    return rule.allowed_dive_codes.some(
      (allowed) => allowed.toUpperCase() === normalized
    );
  }

  if (rule?.allowed_special_dives) {
    for (const block of rule.allowed_special_dives) {
      if (block.codes && block.codes.some(c => c.toUpperCase() === normalized)) {
        return true;
      }
    }
  }

  const match = normalized.match(/^(\d+)([ABCD])?$/);
  if (!match) return false;
  const baseCode = match[1];
  const letter = match[2];
  if (!Object.hasOwn(diveCodes, baseCode)) return false;
  if (letter && !["A", "B", "C", "D"].includes(letter)) return false;
  return true;
}

// Validates an array of dives against the given rule. Checks for:
// - Required number of dives
// - Valid dive codes
// - Allowed heights
// - Required dive groups
// - Special dive blocks (min/max and required)
// - Maximum difficulty per dive and restricted difficulty sum
// - Duplicate dives rules
// Used in DiveForm on every change to determine if the current set of dives is valid and to provide feedback to the user.
export function validateDives(dives, rule, makeEmptyDive, getRuleDiveCount) {
  if (!rule) return true;

  const allowedHeights = normalizeAllowedHeights(rule.allowed_heights);
  const requiredCount = getRuleDiveCount(rule);

  let missingRequiredField = false;
  const usedGroups = new Set();

  delete rule._validationMessageKey;
  delete rule._validationMessageParams;

  // allowed_special_dives logic ---
    // allowed_special_dives logic ---
  if (Array.isArray(rule?.allowed_special_dives)) {
    // Helper: normalize a rule code to uppercase string
    const normalizeRuleCode = (c) => String(c || "").trim().toUpperCase();

    // Helper: does a dive code (from user input) match a rule code?
    // ruleCode can be:
    //  - digits only: "010"  -> matches "010", "010A", "010B", ...
    //  - digits + letter: "100A" -> matches only "100A"
    const diveMatchesRuleCode = (diveCodeRaw, ruleCodeRaw) => {
      if (!diveCodeRaw) return false;
      const diveCode = String(diveCodeRaw).trim().toUpperCase();
      const ruleCode = normalizeRuleCode(ruleCodeRaw);
      if (!ruleCode) return false;

      const ruleMatch = ruleCode.match(/^(\d+)([A-Z])?$/);
      if (!ruleMatch) {
        // fallback to strict equality
        return diveCode === ruleCode;
      }

      const ruleBase = ruleMatch[1];
      const ruleLetter = ruleMatch[2] || null;

      const diveMatch = diveCode.match(/^(\d+)([A-Z])?$/);
      if (!diveMatch) return false;
      const diveBase = diveMatch[1];
      const diveLetter = diveMatch[2] || null;

      if (ruleLetter) {
        // rule expects a specific letter: require exact base+letter match
        return diveBase === ruleBase && diveLetter === ruleLetter;
      } else {
        // rule is digits-only: match any dive with same base (with or without letter)
        return diveBase === ruleBase;
      }
    };

    // For each block validate independently (blocks are independent)
    for (const block of rule.allowed_special_dives) {
      const codesRaw = block.divecodes || block.codes || block.diveCodes || [];
      const codes = (Array.isArray(codesRaw) ? codesRaw : []).map(normalizeRuleCode).filter(Boolean);
      const mode = block.rules?.mode || "one";

      // Count how many dives match any code in this block
      let count = 0;
      for (const d of dives) {
        if (!d?.diveCode) continue;
        const dc = String(d.diveCode).trim().toUpperCase();
        if (!dc) continue;
        // If any code in the block matches this dive, increment
        if (codes.some((rc) => diveMatchesRuleCode(dc, rc))) {
          count++;
        }
      }

      if (mode === "and") {
        // If user selected none from the block -> OK.
        // If user selected some -> ALL codes listed in the block must appear at least once.
        if (count > 0) {
          const allPresent = codes.every((rc) =>
            dives.some((d) => diveMatchesRuleCode(d?.diveCode, rc))
          );
          if (!allPresent) {
            rule._validationMessageKey = "dives.validations.specialDiveRequirement";
            rule._validationMessageParams = { type: "and", block: codes };
            missingRequiredField = true;
          }
        }
        // proceed to next block
        continue;
      }

      if (mode === "one") {
        // At most one dive from this block is allowed (0 or 1 is OK)
        if (count > 1) {
          rule._validationMessageKey = "dives.validations.specialDiveOneExceeded";
          rule._validationMessageParams = { block: codes };
          missingRequiredField = true;
        }
        continue;
      }

      // Unknown mode -> ignore (do not block validation), but be tolerant
    }
  }


  for (let i = 0; i < requiredCount; i++) {
    const d = dives[i] || makeEmptyDive();
    if (!isValidDiveCode(d.diveCode, rule)) {
      missingRequiredField = true;
      continue;
    }
    const match = String(d.diveCode).trim().match(/^(\d)/);
    if (match) usedGroups.add(match[1]);
    const h = parseFloat(String(d.diveHeight).replace(/[^\d.]/g, ""));
    if (isNaN(h) || !allowedHeights.some((ah) => parseFloat(String(ah)) === h)) {
      missingRequiredField = true;
      continue;
    }
  }

  if (rule.groups_required && usedGroups.size < rule.groups_required) {
    missingRequiredField = true;
  }

  const parsedDifficulties = dives.map(
    (d) => parseFloat(String(d.diveDifficulty || "").replace(/[^\d.]/g, "")) || 0
  );

  // --- FIXED RESTRICTED LOGIC ---
  if (
    rule.restricted &&
    typeof rule.restricted.dives === "number" &&
    typeof rule.restricted.difficulty_limit_sum === "number"
  ) {
    const restrictedCount = rule.restricted.dives;

    // restricted difficulty sum
    const restrictedSum = parsedDifficulties
      .slice(0, restrictedCount)
      .reduce((a, b) => a + b, 0);

    // groups
    const restrictedGroups = new Set();
    const restGroups = new Set();

    dives.forEach((d, idx) => {
      const match = String(d.diveCode || "").trim().match(/^(\d)/);
      if (!match) return;
      const g = match[1];

      if (idx < restrictedCount) {
        restrictedGroups.add(g);
      } else {
        restGroups.add(g);
      }
    });

    // --- restricted dives must all be different groups ---
    if (restrictedGroups.size < restrictedCount) {
      rule._validationMessageKey = "dives.validations.restrictedGroupConflict";
      missingRequiredField = true;
    }

    // --- remaining dives only need different groups IF rest === true ---
    if (rule.restricted.rest === true) {
      const restCount = dives.length - restrictedCount;
      if (restGroups.size < restCount) {
        rule._validationMessageKey = "dives.validations.restrictedGroupConflict";
        missingRequiredField = true;
      }
    }

    // difficulty sum limit
    if (restrictedSum > rule.restricted.difficulty_limit_sum) {
      rule._validationMessageKey =
        "dives.validations.restrictedDifficultyExceeded";
      rule._validationMessageParams = {
        limit: rule.restricted.difficulty_limit_sum,
      };
      missingRequiredField = true;
    }
  }

  // max_dd validation
  let maxDD = null;
  if (typeof rule.max_dd === "number") {
    maxDD = rule.max_dd;
  } else if (Array.isArray(rule.max_dd) && rule.max_dd.length > 0) {
    maxDD = Number(rule.max_dd[0]);
  }

  if (maxDD !== null) {
    for (let i = 0; i < parsedDifficulties.length; i++) {
      if (parsedDifficulties[i] > maxDD) {
        rule._validationMessageKey = "dives.validations.maxDifficultyExceeded";
        rule._validationMessageParams = { limit: maxDD };
        missingRequiredField = true;
        break;
      }
    }
  }

  // duplicate dives
  if (rule.duplicate_dives && rule.duplicate_dives !== "True") {
    const seen = {};

    for (const d of dives) {
      if (!d.diveCode) continue;

      const code = String(d.diveCode).trim().toUpperCase();
      const match = code.match(/^(\d+)([ABCD])?$/i);
      if (!match) continue;

      const base = match[1];
      const pos = match[2] ? match[2].toUpperCase() : null;

      if (!seen[base]) seen[base] = new Set();

      if (rule.duplicate_dives === "False") {
        if (seen[base].size > 0) {
          rule._validationMessageKey = "dives.validations.noDuplicateDives";
          rule._validationMessageParams = { diveCode: code };
          missingRequiredField = true;
          break;
        }
        seen[base].add(pos || "NOPOS");
        continue;
      }

      if (rule.duplicate_dives === "Position") {
        if (pos === null) {
          if (seen[base].size > 0) {
            rule._validationMessageKey = "dives.validations.noDuplicateDives";
            rule._validationMessageParams = { diveCode: code };
            missingRequiredField = true;
            break;
          }
          seen[base].add("NOPOS");
          continue;
        }

        if (seen[base].has(pos)) {
          rule._validationMessageKey = "dives.validations.duplicatePosition";
          rule._validationMessageParams = { diveCode: code, position: pos };
          missingRequiredField = true;
          break;
        }

        seen[base].add(pos);
        continue;
      }

      seen[base].add(pos || "NOPOS");
    }
  }

  return !missingRequiredField;
}
