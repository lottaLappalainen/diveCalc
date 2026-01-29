import { jest } from "@jest/globals";
import { getDiveName } from "../utils/getDiveName";

await jest.unstable_mockModule("@/data/divecodes_fin.json", () => ({
  default: {
    "010": "Eteenpäin kaato",
    "101": "Eteenpäin hyppy",
    "102": "Eteenpäin 1 voltti",
    "201": "Taaksepäin hyppy",
    "301": "Ulospäin hyppy",
    "401": "Sisäänpäin hyppy",
    "5111": "Eteenpäin hyppy ½ kierteellä",
    "5212": "Taaksepäin hyppy 1 kierteellä",
    "600": "Käsiseisonnasta hyppy",
    "6122": "Käsiseisonnasta eteenpäin 1 voltti 1 kierteellä",
  },
}));

await jest.unstable_mockModule("@/data/divecodes_en.json", () => ({
  default: {
    "010": "Forward line-up",
    "101": "Forward Dive",
    "102": "Forward 1 Somersault",
    "201": "Back Dive",
    "301": "Reverse Dive",
    "401": "Inward Dive",
    "5111": "Forward Dive ½ Twist",
    "5212": "Back Dive 1 Twist",
    "600": "Armstand Dive",
    "6122": "Armstand Forward Somersault 1 Twist",
  },
}));

const divecodes_fi = await import("@/data/divecodes_fin.json");
const divecodes_en = await import("@/data/divecodes_en.json");

describe("getDiveName", () => {
  const tMock = jest.fn((s) => s);

  beforeEach(() => {
    tMock.mockClear();
  });

  test("returns correct name for basic dives in English", () => {
    expect(getDiveName("101", "en")).toBe("Forward Dive");
    expect(getDiveName("201", "en")).toBe("Back Dive");
    expect(getDiveName("301", "en")).toBe("Reverse Dive");
    expect(getDiveName("401", "en")).toBe("Inward Dive");
  });

  test("returns correct name for basic dives in Finnish", () => {
    expect(getDiveName("101", "fi")).toBe("Eteenpäin hyppy");
    expect(getDiveName("201", "fi")).toBe("Taaksepäin hyppy");
    expect(getDiveName("301", "fi")).toBe("Ulospäin hyppy");
    expect(getDiveName("401", "fi")).toBe("Sisäänpäin hyppy");
  });

  test("handles dives with position letters A-D", () => {
    expect(getDiveName("101A", "en")).toBe("Forward Dive straight position");
    expect(getDiveName("101B", "en")).toBe("Forward Dive pike position");
    expect(getDiveName("101C", "en")).toBe("Forward Dive tuck position");
    expect(getDiveName("101D", "en")).toBe("Forward Dive free position");

    expect(getDiveName("101A", "fi")).toBe("Eteenpäin hyppy suorinvartaloin");
    expect(getDiveName("101B", "fi")).toBe("Eteenpäin hyppy taittaen");
    expect(getDiveName("101C", "fi")).toBe("Eteenpäin hyppy kerien");
    expect(getDiveName("101D", "fi")).toBe("Eteenpäin hyppy suoritustapa vapaa");
  });

  test("handles dives with twists", () => {
    expect(getDiveName("5111", "en")).toBe("Forward Dive ½ Twist");
    expect(getDiveName("5212", "en")).toBe("Back Dive 1 Twist");
    expect(getDiveName("6122", "en")).toBe("Armstand Forward Somersault 1 Twist");

    expect(getDiveName("5111", "fi")).toBe("Eteenpäin hyppy ½ kierteellä");
    expect(getDiveName("5212", "fi")).toBe("Taaksepäin hyppy 1 kierteellä");
    expect(getDiveName("6122", "fi")).toBe("Käsiseisonnasta eteenpäin 1 voltti 1 kierteellä");
  });

  test("ignores case and trims whitespace", () => {
    expect(getDiveName(" 101a ", "en")).toBe("Forward Dive straight position");
    expect(getDiveName("5111 ", "fi")).toBe("Eteenpäin hyppy ½ kierteellä");
  });

  test("returns unknown dive message for unknown codes", () => {
    expect(getDiveName("999", "en", tMock)).toBe("scoring.unknownDive");
    expect(tMock).toHaveBeenCalledWith("scoring.unknownDive", { code: "999" });

    expect(getDiveName("999Z", "fi", tMock)).toBe("scoring.unknownDive");
    expect(tMock).toHaveBeenCalledWith("scoring.unknownDive", { code: "999Z" });
  });

  test("returns empty string for empty, null, or undefined codes", () => {
    expect(getDiveName("", "en")).toBe("");
    expect(getDiveName(null, "en")).toBe("");
    expect(getDiveName(undefined, "fi")).toBe("");
  });

  test("returns unknown dive message for invalid letters not in A-D", () => {
    expect(getDiveName("101E", "en", tMock)).toBe("scoring.unknownDive");
    expect(tMock).toHaveBeenCalledWith("scoring.unknownDive", { code: "101E" });

    expect(getDiveName("101Z", "fi", tMock)).toBe("scoring.unknownDive");
    expect(tMock).toHaveBeenCalledWith("scoring.unknownDive", { code: "101Z" });
  });
});
