import {
  filterEventsByPrintFrom,
  getTeamShort,
  generateScheduleText,
  generateJudgeText,
} from "../utils/print";

// Simple stub for formatDate
const formatDate = (d) => d;

// Override the function in generateScheduleText/generateJudgeText if needed
// If they import it inside utils, you may need to inject it differently

describe("Print utils - simple tests", () => {
  const events = [
    {
      id: 1,
      startTime: "2025-12-12T10:00:00",
      endTime: "2025-12-12T11:00:00",
      category_label_en: "Event 1",
      category_label_fin: "Tapahtuma 1",
      judges: [
        { firstName: "John", lastName: "Doe", role: "Tuomari 1", teamId: 1 },
        { firstName: "Jane", lastName: "Smith", role: "Secretary", teamId: 2 },
      ],
    },
    {
      id: 2,
      startTime: "2025-12-13T12:00:00",
      endTime: "2025-12-13T13:00:00",
      category_label_en: "Event 2",
      category_label_fin: "Tapahtuma 2",
      judges: [],
    },
  ];

  const teamsById = {
    1: { teamShortName: "TeamA" },
    2: { teamShortName: "TeamB" },
  };

  const judges = [
    { firstName: "John", lastName: "Doe", role: "Tuomari", teamId: 1 },
    { firstName: "Jane", lastName: "Smith", role: "Secretary", teamId: 2 },
  ];

  test("filterEventsByPrintFrom - by day", () => {
    const filtered = filterEventsByPrintFrom(events, "day", "2025-12-12");
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe(1);
  });

  test("filterEventsByPrintFrom - by event", () => {
    const filtered = filterEventsByPrintFrom(events, "event", null, 2);
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe(2);
  });

  test("getTeamShort returns correct short name", () => {
    expect(getTeamShort(judges[0], teamsById)).toBe("TeamA");
    expect(getTeamShort({ firstName: "NoTeam" }, teamsById)).toBe("");
  });

  test("generateScheduleText outputs correct schedule", () => {
    const text = generateScheduleText(events, "day", "2025-12-12", null, null, "en");
    expect(text).toContain("Event 1");
    expect(text).toContain("10:00 - 11:00");
  });

  test("generateJudgeText outputs judge list", () => {
    const text = generateJudgeText({
      language: "en",
      showEvents: false,
      stateJudges: judges,
      sortedEvents: [],
      printFrom: null,
      selectedDate: null,
      selectedEvent: null,
      selectedGroup: null,
      teamsById,
    });
    expect(text).toContain("John Doe, TeamA");
    expect(text).toContain("Jane Smith, TeamB");
  });
});
