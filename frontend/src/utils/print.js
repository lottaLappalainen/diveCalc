import { formatDate } from "./date";

// ---- FILTER EVENTS LOGIC ----
export function filterEventsByPrintFrom(allEvents, printFrom, selectedDate, selectedEvent, selectedGroup) {
  let filtered = allEvents;

  if (printFrom === "day" && selectedDate) {
    filtered = allEvents.filter((ev) => {
      if (!ev.startTime) return false;
      const d = ev.startTime.split("T")[0];
      return d === selectedDate;
    });
  } else if (printFrom === "event" && selectedEvent) {
    filtered = allEvents.filter((ev) => ev.id === selectedEvent);
  } else if (printFrom === "group" && selectedGroup) {
    filtered = allEvents.filter(
      (ev) =>
        ev.group === selectedGroup ||
        ev.eventGroup === selectedGroup ||
        ev.groupName === selectedGroup
    );
  }

  return filtered;
}

// ---- TEAM SHORT NAME HELPERS ----
export function getTeamShort(judge, teamsById) {
  if (!judge) return "";

  const teamId =
    judge.teamId ??
    judge.team_id ??
    (typeof judge.team === "number" ? judge.team : null);

  if (!teamId) return "";
  const t = teamsById?.[teamId];
  if (!t) return "";

  return (
    t.teamShortName ||
    t.shortName ||
    t.teamName ||
    t.name ||
    ""
  );
}

// ---- GENERATE SCHEDULE TEXT ----
export function generateScheduleText(sortedEvents, printFrom, selectedDate, selectedEvent, selectedGroup, language) {
  let filtered = filterEventsByPrintFrom(
    sortedEvents,
    printFrom,
    selectedDate,
    selectedEvent,
    selectedGroup
  );

  const byDay = {};
  for (const ev of filtered) {
    if (!ev.startTime) continue;
    const dateKey = ev.startTime.split("T")[0];
    if (!byDay[dateKey]) byDay[dateKey] = [];
    byDay[dateKey].push(ev);
  }

  let out = "";
  const heading = language === "fi" ? "Aikataulu" : "Schedule";
  out += heading + "\n\n";

  const days = Object.keys(byDay).sort();

  for (const d of days) {
    const dayLabel = formatDate(d, language);
    out += dayLabel + "\n";

    const eventsOfDay = (byDay[d] || []).sort((a, b) =>
      (a.startTime || "").localeCompare(b.startTime || "")
    );

    for (const ev of eventsOfDay) {
      const st = ev.startTime?.split("T")[1]?.slice(0, 5) || "";
      const en = ev.endTime?.split("T")[1]?.slice(0, 5) || "";
      const label =
        language === "fi"
          ? ev.category_label_fin || ev.eventName
          : ev.category_label_en || ev.eventName;

      out += `${st} - ${en}    ${label}\n`;
    }
    out += "\n";
  }

  return out.trim();
}

// ---- GENERATE JUDGE LIST TEXT ----
export function generateJudgeText({
  language,
  showEvents,
  stateJudges,
  sortedEvents,
  printFrom,
  selectedDate,
  selectedEvent,
  selectedGroup,
  teamsById,
}) {
  const mainHeading = language === "fi" ? "Tuomarit" : "Judges";

  // NO EVENT VIEW — simple judge list
  if (!showEvents) {
    let out = mainHeading + "\n\n";

    const sortedJudges = [...stateJudges].sort((a, b) => {
      const la = (a.lastName || "").toLowerCase();
      const lb = (b.lastName || "").toLowerCase();
      if (la < lb) return -1;
      if (la > lb) return 1;
      const fa = (a.firstName || "").toLowerCase();
      const fb = (b.firstName || "").toLowerCase();
      if (fa < fb) return -1;
      if (fa > fb) return 1;
      return 0;
    });

    for (const j of sortedJudges) {
      const teamShort = getTeamShort(j, teamsById);
      const team = teamShort ? `, ${teamShort}` : "";
      out += `${j.firstName} ${j.lastName}${team}\n`;
    }

    return out.trim();
  }

  // EVENT VIEW — show judges per event/day
  const filtered = filterEventsByPrintFrom(
    sortedEvents,
    printFrom,
    selectedDate,
    selectedEvent,
    selectedGroup
  );

  const byDay = {};
  for (const ev of filtered) {
    if (!ev.startTime) continue;
    const dateKey = ev.startTime.split("T")[0];
    if (!byDay[dateKey]) byDay[dateKey] = [];
    byDay[dateKey].push(ev);
  }

  let out = mainHeading + "\n\n";
  const days = Object.keys(byDay).sort();

  for (const d of days) {
    const dayLabel = formatDate(d, language);
    out += dayLabel + "\n";

    const eventsOfDay = (byDay[d] || []).sort((a, b) =>
      (a.startTime || "").localeCompare(b.startTime || "")
    );

    for (const ev of eventsOfDay) {
      const st = ev.startTime?.split("T")[1]?.slice(0, 5) || "";
      const en = ev.endTime?.split("T")[1]?.slice(0, 5) || "";
      const label =
        language === "fi"
          ? ev.category_label_fin || ev.eventName
          : ev.category_label_en || ev.eventName;

      out += `${st} - ${en}  ${label}\n`;
      out += (language === "fi" ? "Tuomarit:" : "Judges:") + "\n";

      const evJudges = ev.judges || [];

      // numeric judges 1,2,3,4
      const numbered = evJudges
        .filter(
          (j) =>
            j.role &&
            (String(j.role).toLowerCase().startsWith("tuomari") ||
              j.role.toLowerCase().includes("judge"))
        )
        .map((j) => {
          const numMatch = j.role.match(/\d+/);
          const num = numMatch ? parseInt(numMatch[0], 10) : null;
          return { j, num };
        })
        .sort((a, b) => {
          if (a.num == null && b.num == null) return 0;
          if (a.num == null) return 1;
          if (b.num == null) return -1;
          return a.num - b.num;
        })
        .map((x) => x.j);

      numbered.forEach((j, idx) => {
        const teamShort = getTeamShort(j, teamsById);
        const team = teamShort ? `, ${teamShort}` : "";
        out += `${idx + 1}. ${j.firstName} ${j.lastName}${team}\n`;
      });

      // referee
      const referee = evJudges.find(
        (j) =>
          j.role &&
          (j.role.toLowerCase().includes("ylituomari") ||
            j.role.toLowerCase().includes("referee") ||
            j.role.toLowerCase().includes("headjudge"))
      );
      if (referee) {
        const teamShort = getTeamShort(referee, teamsById);
        const team = teamShort ? `, ${teamShort}` : "";
        out += `${
          language === "fi" ? "Ylituomari" : "Referee"
        }: ${referee.firstName} ${referee.lastName}${team}\n`;
      }

      // secretary
      const secretary = evJudges.find(
        (j) =>
          j.role &&
          (j.role.toLowerCase().includes("sihteeri") ||
            j.role.toLowerCase().includes("secretary"))
      );
      if (secretary) {
        const teamShort = getTeamShort(secretary, teamsById);
        const team = teamShort ? `, ${teamShort}` : "";
        out += `${
          language === "fi" ? "Sihteeri" : "Secretary"
        }: ${secretary.firstName} ${secretary.lastName}${team}\n`;
      }

      out += "\n";
    }
  }

  return out.trim();
}
