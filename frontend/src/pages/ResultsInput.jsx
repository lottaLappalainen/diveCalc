import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import "../styles/ResultsInput.css";
import { loadEventsForCompetitionAsync } from "../actions/thunk/eventAsyncActions";
import { listEventDivers } from "../services/eventDiversService";
import { selectCompetitionAsync } from "../actions/thunk/competitionAsyncActions";

export default function ResultsInput() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const currentCompetition = useSelector(
    (state) => state.competition?.currentCompetition
  );

  // State hooks for all fields
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedDiver, setSelectedDiver] = useState("");
  const [eventDivers, setEventDivers] = useState([]);
  const [awards, setAwards] = useState(["", "", "", "", "", "", ""]);

  // Get events from Redux
  const events = useSelector((state) => {
    if (state.events?.byId && Object.keys(state.events.byId).length > 0) {
      return Object.values(state.events.byId);
    }
    if (Array.isArray(state.events?.events) && state.events.events.length > 0) {
      return state.events.events;
    }
    return [];
  });

  // Get competitions list for debugging/selection
  const competitions = useSelector((state) => state.competition?.list || []);

  // Fetch events for current competition on mount
  useEffect(() => {
    if (currentCompetition?.id) {
      console.log("🚀 Loading events for competition:", currentCompetition.id);
      dispatch(loadEventsForCompetitionAsync(currentCompetition.id));
    } else {
      console.log("❌ No current competition selected");
    }
  }, [dispatch, currentCompetition?.id]);

  // Fetch event divers when selectedEvent changes
  useEffect(() => {
    if (selectedEvent) {
      listEventDivers(selectedEvent).then(setEventDivers);
      // Clear selected diver when event changes
      setSelectedDiver("");
    } else {
      setEventDivers([]);
      setSelectedDiver("");
    }
  }, [selectedEvent]);

  // Fill team input based on selected participant
  const selectedParticipant = eventDivers.find(
    (p) => String(p.id) === String(selectedDiver)
  );

  return (
    <div className="results-input-bg">
      <div className="results-input-card results-input-card-wide">
        <h1 className="results-input-title">
          {t("resultsInput.liveScoring") || "Live scoring"}
        </h1>

        {/* Debug: Competition Selector - Remove this after fixing the issue */}
        {!currentCompetition && competitions.length > 0 && (
          <div
            style={{
              marginBottom: "20px",
              padding: "16px",
              background: "#fff3cd",
              border: "1px solid #ffeaa7",
              borderRadius: "8px",
              color: "#856404",
            }}
          >
            <strong>
              ⚠️{" "}
              {t("resultsInput.noCompetitionSelected") ||
                "No competition selected"}
              !
            </strong>
            <div style={{ marginTop: "8px" }}>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    dispatch(selectCompetitionAsync(e.target.value));
                  }
                }}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "1px solid #ddd",
                  marginRight: "8px",
                }}
              >
                <option value="">
                  {t("resultsInput.selectCompetitionToLoadEvents") ||
                    "Select a competition to load events"}
                </option>
                {competitions.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name || `Competition ${comp.id}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <form className="results-input-form results-input-form-wide">
          {/* Top section: Competition event selector and progress bar */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #e9ecef",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "16px",
            }}
          >
            <select
              className="results-input-select"
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              style={{
                fontSize: "16px",
                padding: "8px 12px",
                border: "1px solid #e0e0e0",
                outline: "none",
                borderRadius: "6px",
                background: "#fff",
                width: "400px",
              }}
            >
              <option value="">
                {t("resultsInput.selectEvent") || "Select event"}
              </option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.eventName ||
                    ev.name ||
                    `Event ${ev.eventNumber || ev.id}`}
                </option>
              ))}
            </select>
            <div
              className="results-input-progress-bar-row"
              style={{ marginTop: "12px" }}
            >
              <span role="img" aria-label="users" style={{ fontSize: "18px" }}>
                👥
              </span>
              <span
                className="results-input-progress-label"
                style={{ fontSize: "14px", color: "#666" }}
              >
                {eventDivers.length}/
                {selectedEvent
                  ? events.find((ev) => String(ev.id) === String(selectedEvent))
                      ?.maxParticipants || 20
                  : 20}
              </span>
              <div
                className="results-input-progress-bar"
                style={{
                  width: "100%",
                  height: "8px",
                  background: "#e0e0e0",
                  borderRadius: "4px",
                }}
              >
                <div
                  className="results-input-progress-bar-fill"
                  style={{
                    width: selectedEvent
                      ? `${Math.min(
                          (eventDivers.length /
                            (events.find(
                              (ev) => String(ev.id) === String(selectedEvent)
                            )?.maxParticipants || 20)) *
                            100,
                          100
                        )}%`
                      : "0%",
                    height: "100%",
                    background: "#2196f3",
                    borderRadius: "4px",
                    transition: "width 0.3s ease",
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* Bottom section: Diver details and awards */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #e9ecef",
              borderRadius: "8px",
              padding: "16px",
            }}
          >
            {/* Diver selector and info */}
            <div
              className="results-input-diver-row"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "24px",
                  minWidth: "0",
                  flexShrink: 0,
                }}
              >
                <div className="results-input-diver-col">
                  <select
                    className="results-input-select"
                    value={selectedDiver}
                    onChange={(e) => setSelectedDiver(e.target.value)}
                    style={{
                      fontSize: "16px",
                      padding: "8px 12px",
                      marginBottom: "0",
                      border: "1px solid #e0e0e0",
                      outline: "none",
                      borderRadius: "6px",
                      background: "#fff",
                      width: "400px",
                      maxWidth: "100%",
                    }}
                  >
                    <option value="">
                      {t("resultsInput.selectDiver") || "Select diver"}
                    </option>
                    {eventDivers.map((diver) => (
                      <option key={diver.id} value={diver.id}>
                        {diver.firstName} {diver.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="results-input-q-row">
                  <span
                    style={{
                      fontSize: "14px",
                      color: "#666",
                      marginRight: "8px",
                    }}
                  >
                    Q
                  </span>
                  <select
                    style={{
                      width: "60px",
                      padding: "6px",
                      borderRadius: "6px",
                      border: "1px solid #ddd",
                      flexShrink: 0,
                    }}
                  >
                    <option>1</option>
                    <option>2</option>
                    <option>3</option>
                  </select>
                </div>
              </div>
              <div
                className="results-input-awards-actions-row"
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  justifyContent: "flex-end",
                  minWidth: "0",
                }}
              >
                <button
                  type="button"
                  className="results-input-btn results-input-btn-request"
                  style={{
                    background: "#2196f3",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    fontSize: "14px",
                    fontWeight: "500",
                    minWidth: "140px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t("resultsInput.requestAwards") || "Request awards"}
                </button>
                <button
                  type="button"
                  className="results-input-btn results-input-btn-accept"
                  style={{
                    background: "#4caf50",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    fontSize: "14px",
                    fontWeight: "500",
                    opacity: 0.7,
                    minWidth: "140px",
                    whiteSpace: "nowrap",
                  }}
                  disabled
                >
                  ✓ {t("resultsInput.acceptAwards") || "Accept awards"}
                </button>
                <button
                  type="button"
                  className="results-input-btn results-input-btn-next"
                  style={{
                    background: "none",
                    color: "#2196f3",
                    border: "1px solid #2196f3",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    fontSize: "14px",
                    fontWeight: "500",
                    textDecoration: "none",
                    minWidth: "120px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t("resultsInput.nextDiver") || "Next diver"} →
                </button>
              </div>
            </div>
            {/* Diver details */}
            <div
              className="results-input-diver-details"
              style={{ marginTop: "12px", marginBottom: "16px" }}
            >
              <div
                className="results-input-team-label"
                style={{ fontSize: "14px", color: "#666", marginBottom: "4px" }}
              >
                <span style={{ fontWeight: "600" }}>
                  {t("resultsInput.team") || "Team"}:
                </span>
                <span
                  className="results-input-team-value"
                  style={{
                    background: "#f5f5f5",
                    padding: "2px 8px",
                    borderRadius: "4px",
                    marginLeft: "8px",
                    color: "#333",
                  }}
                >
                  {selectedParticipant?.team || "—"}
                </span>
              </div>
              <div
                className="results-input-dive-label"
                style={{ fontSize: "14px", color: "#666", marginBottom: "2px" }}
              >
                <span style={{ fontWeight: "600" }}>
                  {t("resultsInput.dive") || "Dive"}:
                </span>{" "}
                <span
                  className="results-input-dive-value"
                  style={{ color: "#333" }}
                >
                  {selectedParticipant?.dive || "—"}
                </span>
                <span style={{ margin: "0 16px", fontWeight: "600" }}>
                  {t("resultsInput.height") || "Height"}:
                </span>
                <span
                  className="results-input-height-value"
                  style={{ color: "#333" }}
                >
                  {selectedParticipant?.height || "—"}
                </span>
                <span style={{ margin: "0 16px", fontWeight: "600" }}>DD:</span>
                <span
                  className="results-input-dd-value"
                  style={{ color: "#333" }}
                >
                  {selectedParticipant?.dd || "—"}
                </span>
              </div>
              <div
                className="results-input-dive-name"
                style={{ fontSize: "14px", color: "#999", marginTop: "4px" }}
              >
                {selectedParticipant?.diveName || "—"}
              </div>
            </div>
            {/* Awards section */}
            <div
              className="results-input-awards-label"
              style={{
                fontSize: "16px",
                fontWeight: "600",
                marginBottom: "12px",
                color: "#333",
              }}
            >
              {t("resultsInput.awards") || "Awards"}
            </div>
            <div
              className="judges-awards-row"
              style={{
                display: "flex",
                gap: "6px",
                marginBottom: "12px",
                alignItems: "center",
                justifyContent: "flex-start",
                flexWrap: "nowrap",
              }}
            >
              {/* Judge score inputs 1-11 */}
              {[...Array(11)].map((_, i) => (
                <div key={i} style={{ position: "relative" }}>
                  <input
                    className="results-input-award results-input-award-square"
                    type="text"
                    value={awards[i] || ""}
                    onChange={(e) => {
                      const arr = [...awards];
                      arr[i] = e.target.value;
                      setAwards(arr);
                    }}
                    style={{
                      width: "36px",
                      height: "36px",
                      border: "1px solid #2196f3",
                      borderRadius: "4px",
                      textAlign: "center",
                      fontSize: "14px",
                      fontWeight: "500",
                      background: "#fff",
                      color: "#333",
                      outline: "none",
                    }}
                  />
                </div>
              ))}

              {/* MAX and Penalty inputs */}
              <div style={{ marginLeft: "12px", display: "flex", gap: "6px" }}>
                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    className="results-input-award results-input-award-max"
                    style={{
                      width: "36px",
                      height: "36px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      textAlign: "center",
                      fontSize: "14px",
                      fontWeight: "500",
                      background: "#f8f9fa",
                      color: "#333",
                      outline: "none",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: "-18px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      fontSize: "10px",
                      color: "#999",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("resultsInput.max") || "MAX"}
                  </div>
                </div>

                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    className="results-input-award results-input-award-penalty"
                    style={{
                      width: "48px",
                      height: "36px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      textAlign: "center",
                      fontSize: "14px",
                      fontWeight: "500",
                      background: "#f8f9fa",
                      color: "#333",
                      outline: "none",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: "-18px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      fontSize: "10px",
                      color: "#999",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("resultsInput.penalty") || "Penalty"}
                  </div>
                </div>
              </div>
            </div>
            <div
              className="results-input-awards-summary-row"
              style={{
                display: "flex",
                gap: "24px",
                fontSize: "14px",
                fontWeight: "500",
                color: "#666",
                marginTop: "6px",
                justifyContent: "flex-start",
              }}
            >
              <span>{t("resultsInput.sum") || "Sum"}: -</span>
              <span>{t("resultsInput.result") || "Result"}: -</span>
              <span>{t("resultsInput.total") || "Total"}: -</span>
              <span>{t("resultsInput.rank") || "Rank"}: -</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
