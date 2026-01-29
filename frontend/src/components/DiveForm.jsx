import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { setNotification, clearNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";

import {
  validateDives,
  normalizeAllowedHeights,
  isValidDiveCode,
} from "../utils/diveValidation";
import ddPlatforms from "../data/dd_platforms.json";
import ddSpringboard from "../data/dd_springboard.json";

const makeEmptyDive = () => ({
  id: `dive_${crypto.randomUUID()}`,
  diveNumber: null,
  diveCode: "",
  diveHeight: "",
  diveDifficulty: "",
  diveDescription: "",
  diveGroups: "",
  diveDirections: "",
});

export default function DiveForm({
  eventId: propEventId = null,
  initialDives = [],
  onSubmit: parentOnSubmit,
} = {}) {
  const params = useParams();
  const { t } = useTranslation();
  const eventId = propEventId || params.eventId || params.id || null;
  const dispatch = useDispatch();

  const event = useSelector((s) => s.events.byId?.[eventId] || null);
  const [currentRule, setCurrentRule] = useState(null);
  const [dives, setDives] = useState([]);
  const [isValid, setIsValid] = useState(true);
  const [overrideEnabled, setOverrideEnabled] = useState(false);
  const [bonusEnabled, setBonusEnabled] = useState(false);

  // Load category rules stored inside event
  useEffect(() => {
    if (event?.rulesetData) {
      setCurrentRule(event.rulesetData);
    } else {
      setCurrentRule(null);
    }
  }, [event]);

  console.log(currentRule);

  const getRuleDiveCount = (rule) => {
    if (!rule) return 0;
    if (typeof rule.dives === "number") return rule.dives;
    if (rule.events && typeof rule.events.dives === "number") return rule.events.dives;
    return 0;
  };

  const ddOverrides = useSelector(
    (state) => state.rules?.rulesData?.dd_overrides
  );

  // Initialize empty dives based on rules
  useEffect(() => {
    if (!currentRule) return;
    const ruleCount = getRuleDiveCount(currentRule);
    setDives(Array.from({ length: ruleCount }, () => makeEmptyDive()));
  }, [currentRule]);

  useEffect(() => {
    if (Array.isArray(initialDives) && initialDives.length > 0) {
      setDives(
        initialDives.map((d, index) => ({
          id: d.id || `dive_${crypto.randomUUID()}`,
          diveNumber: d.diveNumber ?? index + 1,
          diveCode: d.diveCode || "",
          diveHeight: d.diveHeight ?? "",
          diveDifficulty: d.diveDifficulty ?? "",
          diveDescription: d.diveDescription ?? "",
          diveGroups: d.diveGroups ?? "",
          diveDirections: d.diveDirections ?? "",
        }))
      );
    }
  }, [initialDives]);

  // Validate dives
  useEffect(() => {
    const valid = validateDives(dives, currentRule, makeEmptyDive, getRuleDiveCount);
    console.log("dives example", dives)
    console.log("current rule example", currentRule)
    console.log("make empty dive example", makeEmptyDive)
    console.log("rule dive count", getRuleDiveCount)
    setIsValid(valid);
    if (valid) dispatch(clearNotification());
  }, [dives, currentRule, dispatch]);

  // Auto-set height if only one allowed
  useEffect(() => {
    const allowedHeights = normalizeAllowedHeights(currentRule?.allowed_heights);
    const singleHeight = allowedHeights.length === 1 ? allowedHeights[0] : null;

    if (singleHeight !== null) {
      setDives((prev) =>
        prev.map((d) => {
          if (String(d.diveHeight) === String(singleHeight)) return d;
          return { ...d, diveHeight: String(singleHeight) };
        })
      );
    }
  }, [currentRule]);

  // Auto-DD logic + override
  useEffect(() => {
    if (!currentRule) return;

    const board = currentRule.board;
    const ddData = board === "platform" ? ddPlatforms : ddSpringboard;

    setDives((prev) =>
      prev.map((d) => {
        const diveCode = d.diveCode.trim().toUpperCase();
        if (!isValidDiveCode(diveCode, currentRule)) return d;

        if (ddOverrides && ddOverrides[diveCode] !== undefined) {
          return { ...d, diveDifficulty: ddOverrides[diveCode] };
        }

        const h = Number(d.diveHeight);
        if (isNaN(h)) return d;

        const entry = ddData.find(
          (row) => row[0] === diveCode && Number(row[1]) === h
        );

        if (!entry) return d;

        return { ...d, diveDifficulty: entry[2] };
      })
    );
  }, [
    dives.map((d) => `${d.diveCode}-${d.diveHeight}`).join("|"),
    currentRule,
  ]);

  const handleSubmit = (e) => {
    e?.preventDefault?.();
    if (!isValid && !overrideEnabled) {
      dispatch(
        setNotification({
          message: t("notifications.validationFailed"),
          stateType: "error",
        })
      );
      return;
    }

    const ruleDiveCount = getRuleDiveCount(currentRule);
    const normalized = dives.slice(0, ruleDiveCount);

    dispatch(
      setNotification({
        message: t("notifications.divesSubmitted"),
        stateType: "success",
      })
    );

    if (typeof parentOnSubmit === "function") parentOnSubmit(normalized);
  };

  const handleOverrideEnable = () => {
    setOverrideEnabled(true);
    dispatch(
      setNotification({
        message: t("notifications.overrideEnabled"),
        stateType: "loading",
      })
    );
  };

  const handleChange = (index, field, value) => {
    setDives((prev) => {
      const next = prev.slice();
      let updated = { ...next[index], [field]: value };

      if (field === "diveCode") {
        updated.diveDifficulty = ""; 
      }

      next[index] = updated;
      return next;
    });
  };

  const handleAddDive = () => {
    setDives((prev) => [...prev, makeEmptyDive()]);
    dispatch(
      setNotification({
        message: t("notifications.diveAdded"),
        stateType: "success",
      })
    );
  };

  const handleDeleteDive = () => {
    setDives((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
    dispatch(
      setNotification({
        message: t("notifications.diveRemoved"),
        stateType: "success",
      })
    );
  };

  const handleEnableBonus = () => {
    setBonusEnabled(true);
    dispatch(
      setNotification({
        message: t("notifications.bonusEnabled"),
        stateType: "success",
      })
    );
  };

  const ruleRequiredDives = getRuleDiveCount(currentRule);
  const allowedHeightsRaw = Array.isArray(currentRule?.allowed_heights)
    ? currentRule.allowed_heights
    : [1, 3, 5, 10];
  const allowedHeights = normalizeAllowedHeights(allowedHeightsRaw);
  const singleHeight = allowedHeights.length === 1 ? allowedHeights[0] : null;

  const { requiredDivesSatisfied, heightsSatisfied, groupsSatisfied } = useMemo(() => {
    const requiredCount = ruleRequiredDives;
    let reqSatisfied = true;
    for (let i = 0; i < requiredCount; i++) {
      const d = dives[i] || makeEmptyDive();
      if (!isValidDiveCode(d.diveCode, currentRule)) {
        reqSatisfied = false;
        break;
      }
      const h = parseFloat(String(d.diveHeight || "").replace(/[^\d.]/g, ""));
      if (isNaN(h) || !allowedHeights.some((ah) => parseFloat(String(ah)) === h)) {
        reqSatisfied = false;
        break;
      }
    }

    let heightsOk = true;
    if (singleHeight === null) {
      for (let i = 0; i < requiredCount; i++) {
        const d = dives[i] || makeEmptyDive();
        const h = parseFloat(String(d.diveHeight || "").replace(/[^\d.]/g, ""));
        if (isNaN(h) || !allowedHeights.some((ah) => parseFloat(String(ah)) === h)) {
          heightsOk = false;
          break;
        }
      }
    }

    const usedGroups = new Set();
    for (let i = 0; i < requiredCount; i++) {
      const d = dives[i] || makeEmptyDive();
      const match = String(d.diveCode || "").trim().match(/^(\d)/);
      if (match) usedGroups.add(match[1]);
    }
    const groupsReq = currentRule?.groups_required || 0;
    const groupsOk = groupsReq === 0 ? true : usedGroups.size >= groupsReq;

    return {
      requiredDivesSatisfied: reqSatisfied,
      heightsSatisfied: heightsOk,
      groupsSatisfied: groupsOk,
    };
  }, [dives, currentRule, ruleRequiredDives, allowedHeights, singleHeight]);

  return (
    <form onSubmit={handleSubmit}>
      <h1 className="form-section-heading">{t("dives.list")}</h1>

      <div className="form-group">
        {!requiredDivesSatisfied && (
          <div className="form-label">
            {t("dives.validations.requiredDives", { count: ruleRequiredDives })}
          </div>
        )}
        {singleHeight === null && !heightsSatisfied && (
          <div className="form-label">
            {t("dives.validations.allowedHeights", {
              heights: allowedHeights.join(", "),
            })}
          </div>
        )}
        {!groupsSatisfied && currentRule?.groups_required ? (
          <div className="form-label">
            {t("dives.validations.differentGroups", {
              count: currentRule.groups_required,
            })}
          </div>
        ) : null}
        {currentRule?._validationMessageKey && (
          <div className="form-label">
            {t(currentRule._validationMessageKey, currentRule._validationMessageParams)}
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: "12px", fontWeight: "600", marginBottom: "8px", alignItems: "center" }}>
        <div style={{ width: "60px" }} />
        <div style={{ flex: 1, textAlign: "right", paddingRight: "12px" }}>{t("dives.headers.diveCode")}</div>
        <div style={{ flex: 1, textAlign: "right", paddingRight: "12px" }}>{t("dives.headers.height")}</div>
        <div style={{ flex: 1, textAlign: "right", paddingRight: "12px" }}>{t("dives.headers.dd")}</div>
      </div>

      {dives.map((d, index) => (
        <div
          key={d.id}
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "8px",
            alignItems: "center"
          }}
        >
          <div style={{ width: "60px", fontWeight: 500 }}>
            {t("dives.diveNumber", { number: index + 1 })}
          </div>

          <input
            type="text"
            value={d.diveCode}
            onChange={(e) => handleChange(index, "diveCode", e.target.value)}
            style={{
              flex: 1,
              minWidth: 120,
              padding: "0.5rem",
              border: "1px solid #CCCCCC",
              borderRadius: "6px"
            }}
            placeholder={t("dives.placeholders.diveCode")}
          />

          <input
            type="text"
            value={d.diveHeight || (singleHeight ? String(singleHeight) : "")}
            readOnly={singleHeight !== null}
            onChange={(e) => handleChange(index, "diveHeight", e.target.value)}
            style={{
              flex: 1,
              minWidth: 120,
              padding: "0.5rem",
              border: "1px solid #CCCCCC",
              borderRadius: "6px",
              textAlign: "center"
            }}
            placeholder={t("dives.placeholders.height")}
          />

          <input
            type="text"
            value={d.diveDifficulty}
            readOnly={!bonusEnabled}
            onChange={(e) => handleChange(index, "diveDifficulty", e.target.value)}
            style={{
              flex: 1,
              minWidth: 120,
              padding: "0.5rem",
              border: "1px solid #CCCCCC",
              borderRadius: "6px",
              textAlign: "center"
            }}
            placeholder={t("dives.placeholders.dd")}
          />
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginBottom: "8px" }}>
        <button type="button" className="btn-secondary" onClick={handleAddDive}>
          + {t("dives.addDive")}
        </button>
        <button type="button" className="btn-remove" onClick={handleDeleteDive}>
          {t("dives.deleteDive")}
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
        {currentRule?.allow_bonus === "true" && (
          <button type="button" className="btn-add" onClick={handleEnableBonus}>
            {t("dives.addBonus")}
          </button>
        )}

        <button
          type="button"
          className="btn-override"
          onClick={handleOverrideEnable}
        >
          {t("dives.overrideRules")}
        </button>

        <button type="submit" className="btn-primary" disabled={!isValid && !overrideEnabled}>
          {t("dives.submit")}
        </button>
      </div>
    </form>
  );
}
