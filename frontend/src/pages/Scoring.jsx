import { useState, useMemo, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import JudgeScoringView from "../components/JudgeScoringView";
import { useTranslation } from "react-i18next";
import { updateEventResults } from "../actions/eventActions";
import { submitResult, updateResultAction } from "../actions/resultActions";
import { validateEvent } from "../utils/validateEvent";
import { getDiveName } from "../utils/getDiveName";

export default function Scoring() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || "en";
  const dispatch = useDispatch();

  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = useMemo(() => Object.values(eventsById), [eventsById]);

  const rulesData = useSelector((state) => state.rules?.rulesData || null);

  const [selectedEventId, setSelectedEventId] = useState("");
  const [selectedRound, setSelectedRound] = useState(1);
  const [canJudgeSend, setCanJudgeSend] = useState(false);
  const [receivedScore, setReceivedScore] = useState(null);
  const [currentJumperIndex, setCurrentJumperIndex] = useState(0);
  const [step, setStep] = useState(2);
  const [overrideValidation, setOverrideValidation] = useState(false);

  const selectedEvent = events.find((ev) => ev.id === Number(selectedEventId));

  const validationErrors = selectedEvent
    ? validateEvent(selectedEvent, rulesData, t)
    : [];
  const eventIsValid = validationErrors.length === 0 || overrideValidation;

  const divers = Array.isArray(selectedEvent?.divers)
    ? selectedEvent.divers
        .slice()
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    : [];

  const currentDiver = divers[currentJumperIndex] || null;
  const currentDive =
    currentDiver?.dives && currentDiver.dives[selectedRound - 1]
      ? currentDiver.dives[selectedRound - 1]
      : null;

  const totalRounds =
    typeof selectedEvent?.rules?.dives === "number"
      ? selectedEvent.rules.dives
      : currentDiver?.dives?.length || 0;

  useEffect(() => {
    if (!selectedEvent || !currentDiver) return;
    const diverResult = selectedEvent.results?.[currentDiver.id];
    console.log("event", selectedEvent);
    const existingRoundScore = diverResult?.perRound?.find(
      (r) => r.round === selectedRound
    )?.score;
    setReceivedScore(existingRoundScore ?? null);
  }, [selectedEvent, currentDiver, selectedRound]);

  const handleEventChange = (e) => {
    const id = e.target.value;
    setSelectedEventId(id);
    setCurrentJumperIndex(0);
    setReceivedScore(null);
    setCanJudgeSend(false);
    setSelectedRound(1);
    setStep(2);
    setOverrideValidation(false);
  };

  const handleRequestPoints = () => {
    if (!selectedEventId || !currentDiver) return;
    setCanJudgeSend(true);
    setReceivedScore(null);
    setStep(3);
  };

  const handleAcceptPoints = async () => {
    if (!currentDiver || !selectedEventId) return;

    const diverId = currentDiver.id;
    const prevResults = selectedEvent?.results?.[diverId] || {
      totalPoints: 0,
      perRound: [],
      placement: "-",
    };

    const filteredPerRound = prevResults.perRound.filter(
      (r) => r.round !== selectedRound
    );

    const newPerRound = [
      ...filteredPerRound,
      { round: selectedRound, score: receivedScore },
    ];

    const totalPoints =
      filteredPerRound.reduce((sum, r) => sum + r.score, 0) +
      (receivedScore || 0);

    const updatedResults = {
      ...selectedEvent.results,
      [diverId]: {
        ...prevResults,
        totalPoints,
        perRound: newPerRound,
      },
    };

    const sortedDivers = Object.entries(updatedResults)
      .map(([id, data]) => ({ id, total: data.totalPoints }))
      .sort((a, b) => b.total - a.total);

    sortedDivers.forEach((diver, idx) => {
      updatedResults[diver.id].placement = idx + 1;
    });

    // Update local state first
    dispatch(updateEventResults(selectedEventId, updatedResults));

    // Save to backend
    try {
      const resultData = {
        diverId: parseInt(diverId),
        scores: totalPoints,
        placement: updatedResults[diverId].placement,
        perRound: newPerRound,
      };

      // Check if result already exists and update or create accordingly
      const existingResult = selectedEvent?.results?.[diverId];
      if (existingResult && existingResult.hasBackendRecord) {
        await dispatch(
          updateResultAction(selectedEventId, diverId, resultData)
        );
      } else {
        await dispatch(submitResult(selectedEventId, resultData));
        // Mark that this result now has a backend record
        const updatedResultsWithFlag = {
          ...updatedResults,
          [diverId]: {
            ...updatedResults[diverId],
            hasBackendRecord: true,
          },
        };
        dispatch(updateEventResults(selectedEventId, updatedResultsWithFlag));
      }
    } catch (error) {
      console.error("Failed to save result to backend:", error);
      // Could add error notification here
    }

    setStep(1);
  };

  const handleNextJumper = () => {
    if (!selectedEventId || divers.length === 0) return;
    const isLastDiver = currentJumperIndex + 1 >= divers.length;
    const isLastRound = selectedRound >= totalRounds;

    if (isLastDiver) {
      if (!isLastRound) {
        setSelectedRound(selectedRound + 1);
        setCurrentJumperIndex(0);
      } else {
        console.log("🏁 All rounds completed.");
      }
    } else {
      setCurrentJumperIndex(currentJumperIndex + 1);
    }

    setReceivedScore(null);
    setCanJudgeSend(false);
    setStep(2);
  };

  const diverResult = selectedEvent?.results?.[currentDiver?.id];
  const totalPoints = diverResult?.totalPoints ?? 0;
  const placement = diverResult?.placement ?? "-";

  const isLastDiver = currentJumperIndex + 1 >= divers.length;
  const isLastRound = selectedRound >= totalRounds;
  const disableNextButton = isLastDiver && isLastRound;

  const nextDisabled = step !== 1 || disableNextButton || !eventIsValid;
  const requestDisabled = step !== 2 || !eventIsValid;
  const acceptDisabled = step !== 3 || receivedScore === null || !eventIsValid;

  return (
    <div>
      <h2>{t("scoring.title")}</h2>

      <div>
        <select value={selectedEventId} onChange={handleEventChange}>
          <option value="">{t("scoring.selectPlaceholder")}</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.eventName ||
                t("scoring.defaultEventName", {
                  id: ev.eventNumber || ev.id,
                })}
            </option>
          ))}
        </select>
      </div>

      {selectedEvent && !eventIsValid && (
        <div style={{ color: "red", marginTop: "1em" }}>
          <strong>{t("scoring.eventNotValid")}:</strong>
          <ul>
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
          <button
            onClick={() => setOverrideValidation(true)}
            style={{
              marginTop: "0.5em",
              backgroundColor: "#ccc",
              border: "1px solid #888",
            }}
          >
            {t("scoring.overrideValidation")}
          </button>
        </div>
      )}

      {selectedEvent && (
        <div
          style={{
            opacity: eventIsValid ? 1 : 0.5,
            pointerEvents: eventIsValid ? "auto" : "none",
          }}
        >
          {totalRounds > 0 && (
            <select
              value={selectedRound}
              onChange={(e) => setSelectedRound(Number(e.target.value))}
            >
              {Array.from({ length: totalRounds }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {t("scoring.roundNumber", { round: i + 1 })}
                </option>
              ))}
            </select>
          )}

          <select
            value={currentJumperIndex}
            onChange={(e) =>
              setCurrentJumperIndex(parseInt(e.target.value, 10))
            }
          >
            {divers.map((d, idx) => (
              <option key={d.id} value={idx}>
                {`${d.order || idx + 1}. ${d.lastName} ${d.firstName}`}
              </option>
            ))}
          </select>

          {currentDive ? (
            <div>
              <p>
                <strong>{t("scoring.diveCode")}:</strong> {currentDive.dive}
              </p>
              <p>{getDiveName(currentDive.dive, lang, t)}</p>
              <p>
                <strong>{t("scoring.height")}:</strong> {currentDive.height} m
              </p>
              <p>
                <strong>{t("scoring.difficulty")}:</strong>{" "}
                {currentDive.difficulty}
              </p>
            </div>
          ) : (
            <p>{t("scoring.noDiveInfo")}</p>
          )}

          <p>
            <strong>{t("scoring.score")}:</strong>{" "}
            {receivedScore != null ? receivedScore : "—"}
          </p>

          <p>
            <strong>{t("scoring.result")}:</strong> {totalPoints.toFixed(2)}
          </p>
          <p>
            <strong>{t("scoring.placement")}:</strong> {placement}
          </p>

          <div style={{ marginTop: "1em" }}>
            <button onClick={handleNextJumper} disabled={nextDisabled}>
              {t("scoring.nextJumper")}
            </button>
            <button onClick={handleRequestPoints} disabled={requestDisabled}>
              {t("scoring.requestPoints")}
            </button>
            <button onClick={handleAcceptPoints} disabled={acceptDisabled}>
              {t("scoring.acceptPoints")}
            </button>
          </div>
        </div>
      )}

      <JudgeScoringView canSend={canJudgeSend} onSendScore={setReceivedScore} />
    </div>
  );
}
