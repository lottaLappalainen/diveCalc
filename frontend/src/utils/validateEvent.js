export const validateEvent = (event, t) => {
  const errors = [];

  if (!event) {
    errors.push(t("checkEvent.noEventSelected"));
    return errors;
  }

  const ruleDiveCount = event.dives || null; 
  const divers = Array.isArray(event.divers) ? event.divers : [];
  const judges = Array.isArray(event.judges) ? event.judges : [];

  // Check that there are divers
  if (divers.length === 0) {
    errors.push(t("checkEvent.errorNoDivers"));
  }

  // Check divers have correct dive count
  for (const diver of divers) {
    const diveCount = Array.isArray(diver.dives) ? diver.dives.length : 0;
    if (!ruleDiveCount || diveCount !== ruleDiveCount) {
      errors.push(
        t("checkEvent.errorDiveCount", {
          diver: `${diver.lastName || ""} ${diver.firstName || ""}`.trim(),
          have: diveCount,
          need: ruleDiveCount || "?",
        })
      );
    }
  }

  // Check that there is a diving order
  const allHaveOrder = divers.every(
    (d) => typeof d.order === "number" && d.order > 0
  );
  if (!allHaveOrder) {
    errors.push(t("checkEvent.errorOrderMissing"));
  }

  // Check that there are judges
  const validJudges = judges.filter((j) => {
    if (!j) return false;
    const role = (j.role || j.title || j.position || "").toLowerCase();
    return (
      role.includes("tuomari") ||
      role.includes("judge") ||
      !role 
    );
  });

  if (validJudges.length === 0) {
    errors.push(t("checkEvent.errorNoJudges"));
  }

  return errors;
};
