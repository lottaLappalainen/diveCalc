import { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { fetchEventLeaderboard } from "../actions/resultActions";
import { useWebSocket } from "../hooks/useWebSocket";

export default function PublicLeaderboard() {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  // Get current event ID from localStorage (set by admin)
  const [selectedEventId, setSelectedEventId] = useState(() => {
    return localStorage.getItem("publicLeaderboardEventId") || "";
  });

  // Get leaderboard data from Redux store
  const leaderboards = useSelector(
    (state) => state.results?.leaderboards || {}
  );
  const loading = useSelector((state) => state.results?.loading || false);

  const currentLeaderboard = selectedEventId
    ? leaderboards[selectedEventId]
    : null;

  // Get events from Redux store
  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = Object.values(eventsById);
  const selectedEvent = events.find((ev) => ev.id === Number(selectedEventId));

  // Handle WebSocket real-time updates
  const handleResultUpdate = useCallback(() => {
    console.log("🔄 Refreshing leaderboard due to WebSocket update");
    if (selectedEventId) {
      dispatch(fetchEventLeaderboard(selectedEventId));
    }
  }, [dispatch, selectedEventId]);

  // Connect to WebSocket for real-time updates
  useWebSocket(selectedEventId, handleResultUpdate);

  // Load event ID from localStorage on mount
  useEffect(() => {
    const storedEventId = localStorage.getItem("publicLeaderboardEventId");
    if (storedEventId) {
      setSelectedEventId(storedEventId);
    }
  }, []);

  // Initial load and when event changes
  useEffect(() => {
    if (selectedEventId) {
      dispatch(fetchEventLeaderboard(selectedEventId));
    }
  }, [dispatch, selectedEventId]);

  const getPlacementStyle = (placement) => {
    switch (placement) {
      case 1:
        return { backgroundColor: "#ffd700", color: "#000", fontSize: "1.2em" }; // Gold
      case 2:
        return { backgroundColor: "#c0c0c0", color: "#000", fontSize: "1.1em" }; // Silver
      case 3:
        return { backgroundColor: "#cd7f32", color: "#fff", fontSize: "1.1em" }; // Bronze
      default:
        return { fontSize: "1em" };
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#1a1a2e",
        color: "#fff",
        padding: "40px 20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* Event Info - Only show event name */}
      {selectedEvent && (
        <div
          style={{
            marginBottom: "40px",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: "3.5em",
              margin: "0 0 15px 0",
              textTransform: "uppercase",
              letterSpacing: "3px",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: "bold",
            }}
          >
            {selectedEvent.eventName ||
              `Event ${selectedEvent.eventNumber || selectedEvent.id}`}
          </h1>
          <div style={{ fontSize: "1.6em", opacity: 0.8, color: "#a0a0a0" }}>
            {selectedEvent.eventCategory && (
              <span>
                {selectedEvent.eventCategory}
                {selectedEvent.eventGender && " • "}
              </span>
            )}
            {selectedEvent.eventGender && (
              <span>{selectedEvent.eventGender}</span>
            )}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div
          style={{
            textAlign: "center",
            fontSize: "1.8em",
            padding: "60px",
            opacity: 0.7,
          }}
        >
          {t("leaderboard.loading", "Loading results...")}
        </div>
      )}

      {/* Leaderboard Table */}
      {currentLeaderboard && currentLeaderboard.length > 0 ? (
        <div>
          <table
            style={{
              width: "100%",
              borderCollapse: "separate",
              borderSpacing: "0 10px",
              marginTop: "20px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#0f3460" }}>
                <th
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    fontSize: "1.3em",
                    borderTopLeftRadius: "10px",
                    borderBottomLeftRadius: "10px",
                  }}
                >
                  {t("leaderboard.placement", "PLACE")}
                </th>
                <th
                  style={{
                    padding: "20px",
                    textAlign: "left",
                    fontSize: "1.3em",
                  }}
                >
                  {t("leaderboard.name", "NAME")}
                </th>
                <th
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    fontSize: "1.3em",
                  }}
                >
                  {t("leaderboard.age", "AGE")}
                </th>
                <th
                  style={{
                    padding: "20px",
                    textAlign: "left",
                    fontSize: "1.3em",
                  }}
                >
                  {t("leaderboard.team", "TEAM")}
                </th>
                <th
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    fontSize: "1.3em",
                    borderTopRightRadius: "10px",
                    borderBottomRightRadius: "10px",
                  }}
                >
                  {t("leaderboard.score", "SCORE")}
                </th>
              </tr>
            </thead>
            <tbody>
              {currentLeaderboard.map((participant) => (
                <tr
                  key={participant.part_id}
                  style={{
                    ...getPlacementStyle(participant.res_placement),
                    backgroundColor:
                      participant.res_placement <= 3
                        ? getPlacementStyle(participant.res_placement)
                            .backgroundColor
                        : "#16213e",
                    transition: "all 0.3s ease",
                  }}
                >
                  <td
                    style={{
                      padding: "25px",
                      textAlign: "center",
                      fontWeight: "bold",
                      fontSize: getPlacementStyle(participant.res_placement)
                        .fontSize,
                      borderTopLeftRadius: "10px",
                      borderBottomLeftRadius: "10px",
                    }}
                  >
                    {participant.res_placement}
                  </td>
                  <td
                    style={{
                      padding: "25px",
                      fontSize: getPlacementStyle(participant.res_placement)
                        .fontSize,
                      fontWeight:
                        participant.res_placement <= 3 ? "bold" : "normal",
                    }}
                  >
                    {participant.part_first_name} {participant.part_last_name}
                  </td>
                  <td
                    style={{
                      padding: "25px",
                      textAlign: "center",
                      fontSize: getPlacementStyle(participant.res_placement)
                        .fontSize,
                    }}
                  >
                    {participant.part_age || "-"}
                  </td>
                  <td
                    style={{
                      padding: "25px",
                      fontSize: getPlacementStyle(participant.res_placement)
                        .fontSize,
                    }}
                  >
                    {participant.team_name ||
                      t("leaderboard.noTeam", "No Team")}
                  </td>
                  <td
                    style={{
                      padding: "25px",
                      textAlign: "center",
                      fontWeight: "bold",
                      fontSize: getPlacementStyle(participant.res_placement)
                        .fontSize,
                      borderTopRightRadius: "10px",
                      borderBottomRightRadius: "10px",
                    }}
                  >
                    {typeof participant.res_scores === "string"
                      ? parseFloat(participant.res_scores).toFixed(2)
                      : participant.res_scores?.toFixed(2) || "0.00"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        selectedEventId &&
        !loading && (
          <div
            style={{
              textAlign: "center",
              fontSize: "1.5em",
              padding: "60px",
              opacity: 0.7,
            }}
          >
            {t("leaderboard.noResults", "No results available for this event.")}
          </div>
        )
      )}

      {!selectedEventId && (
        <div
          style={{
            textAlign: "center",
            fontSize: "2em",
            padding: "100px 20px",
            opacity: 0.5,
          }}
        >
          {t("leaderboard.waitingForEvent", "Waiting for event to be set...")}
        </div>
      )}
    </div>
  );
}
