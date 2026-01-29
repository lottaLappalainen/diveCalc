import { useMemo, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { jsPDF } from "jspdf";

import {
  filterEventsByPrintFrom,
  generateScheduleText,
  generateJudgeText,
} from "../utils/print";

import PrintForm from "../components/PrintForm";
import "../styles/components.css";
import "../styles/print.css";

export default function Print() {
  const { t, i18n } = useTranslation();

  const competition = useSelector((s) => s.competitions?.currentCompetition);
  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = useMemo(() => Object.values(eventsById), [eventsById]);
  const participants = useSelector((s) => s.participants?.participants || []);
  const stateJudges = useSelector((s) => s.judges?.judges || []);
  const groupsById = useSelector((s) => s.eventGroups?.byId || {});
  const allGroupIds = useSelector((s) => s.eventGroups?.allIds || []);
  const eventDivers = useSelector((s) => s.eventDivers?.items || []);
  const eventJudges = useSelector((s) => s.eventJudges?.items || []);

  const divesByKey = useSelector((s) => s.dives?.byKey || {});
  const teamsById = useSelector((s) => {
    const arr = s.teams?.teams || [];
    const map = {};
    for (const t of arr) map[t.id] = t;
    return map;
  });

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      const tA = a.startTime || "";
      const tB = b.startTime || "";
      return tA.localeCompare(tB);
    });
  }, [events]);

  // console.log("Print page rendered with events:", events);
  // console.log("event Divers:", eventDivers);
  // console.log("event Judges:", eventJudges);

  useEffect(() => {
    if (competition && (eventDivers.length === 0 || eventJudges.length === 0)) {
      // TODO: Dispatch actions to load eventDivers and eventJudges
      // Here we need to dispatch actions to load eventDivers and eventJudges
    }
  }, [competition, eventDivers, eventJudges]);

  const eventsWithPeople = useMemo(() => {
    return events.map(ev => {
      const divers = eventDivers.filter(d => d.eventId === ev.id);
      const judges = eventJudges.filter(j => j.eventId === ev.id);

      const diversWithDives = divers.map(diver => {
        const key = `${ev.id}:${diver.id}`;
        return {
          ...diver,
          dives: divesByKey[key] || []
        };
      });

      return {
        ...ev,
        divers: diversWithDives,
        judges
      };
    });
  }, [events, eventDivers, eventJudges, divesByKey]);

  useEffect(() => {
    console.log("======= EVENT DATA CHECK =======");

    eventsWithPeople.forEach(ev => {
      console.log(`\nEVENT ${ev.id}: ${ev.eventName || ev.category}`);

      // Judges
      console.log("  Judges:");
      if (!ev.judges?.length) {
        console.log("    (none)");
      } else {
        ev.judges.forEach(j =>
          console.log(`    - ${j.lastName} ${j.firstName}`)
        );
      }

      // Divers + dives
      console.log("  Divers:");
      if (!ev.divers?.length) {
        console.log("    (none)");
      } else {
        ev.divers.forEach(diver => {
          console.log(
            `    - ${diver.lastName} ${diver.firstName} (Dives: ${diver.dives.length})`
          );

          diver.dives.forEach(dive =>
            console.log(`        • ${dive.code} (DD ${dive.dd})`)
          );
        });
      }
    });

    console.log("================================");
  }, [eventsWithPeople]);


  const [printTo, setPrintTo] = useState("display");
  const [language, setLanguage] = useState(i18n?.language || "fi");
  const [printType, setPrintType] = useState("schedule");
  const [printFrom, setPrintFrom] = useState("competition");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedDiver, setSelectedDiver] = useState("");
  const [showEvents, setShowEvents] = useState(false);

  const renderPrintFromOptions = () => {
    if (printType === "schedule") {
      return (
        <>
          <option value="competition">{t("print.fromCompetition")}</option>
          <option value="day">{t("print.fromDay")}</option>
        </>
      );
    }
    if (printType === "judgeList") {
      return (
        <>
          <option value="competition">{t("print.fromCompetition")}</option>
          <option value="day">{t("print.fromDay")}</option>
          <option value="event">{t("print.fromSelectedEvents")}</option>
          <option value="group">{t("print.fromEventGroup")}</option>
        </>
      );
    }
    if (printType === "diveList") {
      return (
        <>
          <option value="competition">{t("print.fromCompetition")}</option>
          <option value="day">{t("print.fromDay")}</option>
          <option value="group">{t("print.fromEventGroup")}</option>
          <option value="event">{t("print.fromSelectedEvents")}</option>
          <option value="diver">{t("print.fromDiver")}</option>
        </>
      );
    }
    return null;
  };


  const handlePrint = () => {
    let text = "";

    if (printType === "schedule") {
      text = generateScheduleText(
        sortedEvents,
        printFrom,
        selectedDate,
        selectedEvent,
        selectedGroup,
        language
      );
    } else if (printType === "judgeList") {
      text = generateJudgeText({
        language,
        showEvents,
        stateJudges,
        sortedEvents,
        printFrom,
        selectedDate,
        selectedEvent,
        selectedGroup,
        teamsById,
      });
    } else if (printType === "diveList") {
      text = "Dive list printing selected. (Logic not implemented yet)";
    } else {
      alert(
        "This implementation currently supports only Schedule, Judge List, and Dive List selection."
      );
      return;
    }

    if (!text) {
      alert(language === "fi" ? "Ei tulostettavaa sisältöä." : "No printable content.");
      return;
    }

    if (printTo === "display") {
      const blob = new Blob([text], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      return;
    }

    if (printTo === "print") {
      const doc = new jsPDF();
      let y = 10;

      text.split("\n").forEach((line) => {
        doc.text(line, 10, y);
        y += 7;
        if (y > 280) {
          doc.addPage();
          y = 10;
        }
      });

      const filename =
        printType === "schedule"
          ? language === "fi"
            ? "aikataulu.pdf"
            : "schedule.pdf"
          : printType === "judgeList"
          ? language === "fi"
            ? "tuomarit.pdf"
            : "judges.pdf"
          : language === "fi"
          ? "divelist.pdf"
          : "divelist.pdf";

      doc.save(filename);
    }
  };

  const eventGroups = useMemo(
    () => allGroupIds.map((id) => groupsById[id]).filter(Boolean),
    [allGroupIds, groupsById]
  );

  const filteredEventsForDive = useMemo(() => {
    if (!selectedGroup) return sortedEvents;
    return sortedEvents.filter(
      (ev) =>
        ev.eventGroup === selectedGroup ||
        ev.group === selectedGroup ||
        ev.groupName === selectedGroup
    );
  }, [sortedEvents, selectedGroup]);

  const filteredDiversForDive = useMemo(() => {
    if (!selectedEvent) return participants;
    const ev = eventsById[selectedEvent];
    if (!ev || !ev.divers) return [];
    return participants.filter((p) => ev.divers.some((d) => d.id === p.id));
  }, [selectedEvent, participants, eventsById]);

  return (
    <div>
      <h1>{t("print.title")}</h1>

      <div className="print-card">
        <h2 className="form-section-heading">
          {t("print.printHeading")}
        </h2>

      <PrintForm
        t={t}
        language={language}
        printTo={printTo}
        printType={printType}
        printFrom={printFrom}
        selectedDate={selectedDate}
        selectedEvent={selectedEvent}
        selectedGroup={selectedGroup}
        selectedDiver={selectedDiver}
        showEvents={showEvents}
        sortedEvents={sortedEvents}
        eventGroups={eventGroups}
        filteredEventsForDive={filteredEventsForDive}
        filteredDiversForDive={filteredDiversForDive}
        renderPrintFromOptions={renderPrintFromOptions}
        handlePrint={handlePrint}
        setPrintTo={setPrintTo}
        setLanguage={setLanguage}
        setPrintType={setPrintType}
        setPrintFrom={setPrintFrom}
        setSelectedDate={setSelectedDate}
        setSelectedEvent={setSelectedEvent}
        setSelectedGroup={setSelectedGroup}
        setSelectedDiver={setSelectedDiver}
        setShowEvents={setShowEvents}
      />
      </div>
    </div>
  );
}