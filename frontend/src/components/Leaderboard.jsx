import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { fetchEventLeaderboard } from "../actions/resultActions";

export default function Leaderboard() {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const [selectedEventId, setSelectedEventId] = useState("");

  // Get events from Redux store
  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = Object.values(eventsById);

  // Get leaderboard data from Redux store
  const leaderboards = useSelector(
    (state) => state.results?.leaderboards || {}
  );
  const loading = useSelector((state) => state.results?.loading || false);
  const error = useSelector((state) => state.results?.error);

  const currentLeaderboard = selectedEventId
    ? leaderboards[selectedEventId]
    : null;
  const selectedEvent = events.find((ev) => ev.id === Number(selectedEventId));

  const handleEventChange = (e) => {
    const eventId = e.target.value;
    setSelectedEventId(eventId);

    if (eventId) {
      dispatch(fetchEventLeaderboard(eventId));
    }
  };

  const getPlacementStyle = (placement) => {
    switch (placement) {
      case 1:
        return { backgroundColor: "#ffd700", color: "#000" }; // Gold
      case 2:
        return { backgroundColor: "#c0c0c0", color: "#000" }; // Silver
      case 3:
        return { backgroundColor: "#cd7f32", color: "#fff" }; // Bronze
      default:
        return {};
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>{t("leaderboard.title", "Event Leaderboard")}</h2>

      {/* Event Selection */}
      <div style={{ marginBottom: "20px" }}>
        <label htmlFor="event-select" style={{ marginRight: "10px" }}>
          {t("leaderboard.selectEvent", "Select Event:")}
        </label>
        <select
          id="event-select"
          value={selectedEventId}
          onChange={handleEventChange}
          style={{ padding: "5px", minWidth: "200px" }}
        >
          <option value="">
            {t("leaderboard.selectPlaceholder", "-- Select an event --")}
          </option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.eventName || `Event ${event.eventNumber || event.id}`}
            </option>
          ))}
        </select>
      </div>

      {/* Loading State */}
      {loading && <p>{t("leaderboard.loading", "Loading leaderboard...")}</p>}

      {/* Error State */}
      {error && (
        <div style={{ color: "red", marginBottom: "20px" }}>
          <strong>{t("leaderboard.error", "Error:")} </strong>
          {error}
        </div>
      )}

      {/* Event Info */}
      {selectedEvent && (
        <div
          style={{
            marginBottom: "20px",
            padding: "10px",
            backgroundColor: "#f5f5f5",
            borderRadius: "5px",
          }}
        >
          <h3>
            {selectedEvent.eventName ||
              `Event ${selectedEvent.eventNumber || selectedEvent.id}`}
          </h3>
          <p>
            <strong>{t("leaderboard.category", "Category:")} </strong>
            {selectedEvent.eventCategory ||
              t("leaderboard.notSpecified", "Not specified")}
          </p>
          <p>
            <strong>{t("leaderboard.gender", "Gender:")} </strong>
            {selectedEvent.eventGender ||
              t("leaderboard.notSpecified", "Not specified")}
          </p>
        </div>
      )}

      {/* Leaderboard Table */}
      {currentLeaderboard && currentLeaderboard.length > 0 ? (
        <div>
          <h3>{t("leaderboard.results", "Results")}</h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "10px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#333", color: "#fff" }}>
                <th
                  style={{
                    padding: "10px",
                    border: "1px solid #ddd",
                    textAlign: "center",
                  }}
                >
                  {t("leaderboard.placement", "Place")}
                </th>
                <th
                  style={{
                    padding: "10px",
                    border: "1px solid #ddd",
                    textAlign: "left",
                  }}
                >
                  {t("leaderboard.name", "Name")}
                </th>
                <th
                  style={{
                    padding: "10px",
                    border: "1px solid #ddd",
                    textAlign: "center",
                  }}
                >
                  {t("leaderboard.age", "Age")}
                </th>
                <th
                  style={{
                    padding: "10px",
                    border: "1px solid #ddd",
                    textAlign: "left",
                  }}
                >
                  {t("leaderboard.team", "Team")}
                </th>
                <th
                  style={{
                    padding: "10px",
                    border: "1px solid #ddd",
                    textAlign: "center",
                  }}
                >
                  {t("leaderboard.score", "Score")}
                </th>
                <th
                  style={{
                    padding: "10px",
                    border: "1px solid #ddd",
                    textAlign: "center",
                  }}
                >
                  {t("leaderboard.rounds", "Rounds")}
                </th>
              </tr>
            </thead>
            <tbody>
              {currentLeaderboard.map((participant) => (
                <tr
                  key={participant.part_id}
                  style={{
                    ...getPlacementStyle(participant.res_placement),
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  <td
                    style={{
                      padding: "8px",
                      border: "1px solid #ddd",
                      textAlign: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {participant.res_placement}
                  </td>
                  <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                    {participant.part_first_name} {participant.part_last_name}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      border: "1px solid #ddd",
                      textAlign: "center",
                    }}
                  >
                    {participant.part_age}
                  </td>
                  <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                    {participant.team_name ||
                      t("leaderboard.noTeam", "Individual")}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      border: "1px solid #ddd",
                      textAlign: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {typeof participant.res_scores === "number"
                      ? participant.res_scores.toFixed(2)
                      : participant.res_scores}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      border: "1px solid #ddd",
                      textAlign: "center",
                    }}
                  >
                    {participant.res_per_round
                      ? Array.isArray(participant.res_per_round)
                        ? participant.res_per_round.length
                        : Object.keys(participant.res_per_round).length
                      : 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        selectedEventId &&
        !loading && (
          <p>
            {t("leaderboard.noResults", "No results found for this event.")}
          </p>
        )
      )}

      {/* Medal Podium for Top 3 */}
      {currentLeaderboard && currentLeaderboard.length >= 3 && (
        <div style={{ marginTop: "30px" }}>
          <h3>{t("leaderboard.podium", "Medal Podium")}</h3>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
              gap: "20px",
              marginTop: "20px",
              minHeight: "150px",
            }}
          >
            {/* Second Place */}
            <div
              style={{
                textAlign: "center",
                padding: "15px",
                backgroundColor: "#c0c0c0",
                color: "#000",
                borderRadius: "10px 10px 0 0",
                minHeight: "100px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ fontSize: "24px", fontWeight: "bold" }}>🥈</div>
              <div style={{ fontWeight: "bold", fontSize: "16px" }}>2nd</div>
              <div>
                {currentLeaderboard[1]?.part_first_name}{" "}
                {currentLeaderboard[1]?.part_last_name}
              </div>
              <div style={{ fontSize: "14px" }}>
                {typeof currentLeaderboard[1]?.res_scores === "number"
                  ? currentLeaderboard[1].res_scores.toFixed(2)
                  : currentLeaderboard[1]?.res_scores}
              </div>
            </div>

            {/* First Place */}
            <div
              style={{
                textAlign: "center",
                padding: "20px",
                backgroundColor: "#ffd700",
                color: "#000",
                borderRadius: "10px 10px 0 0",
                minHeight: "130px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ fontSize: "32px", fontWeight: "bold" }}>🥇</div>
              <div style={{ fontWeight: "bold", fontSize: "18px" }}>1st</div>
              <div style={{ fontWeight: "bold" }}>
                {currentLeaderboard[0]?.part_first_name}{" "}
                {currentLeaderboard[0]?.part_last_name}
              </div>
              <div style={{ fontSize: "16px", fontWeight: "bold" }}>
                {typeof currentLeaderboard[0]?.res_scores === "number"
                  ? currentLeaderboard[0].res_scores.toFixed(2)
                  : currentLeaderboard[0]?.res_scores}
              </div>
            </div>

            {/* Third Place */}
            <div
              style={{
                textAlign: "center",
                padding: "10px",
                backgroundColor: "#cd7f32",
                color: "#fff",
                borderRadius: "10px 10px 0 0",
                minHeight: "80px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ fontSize: "20px", fontWeight: "bold" }}>🥉</div>
              <div style={{ fontWeight: "bold", fontSize: "14px" }}>3rd</div>
              <div>
                {currentLeaderboard[2]?.part_first_name}{" "}
                {currentLeaderboard[2]?.part_last_name}
              </div>
              <div style={{ fontSize: "12px" }}>
                {typeof currentLeaderboard[2]?.res_scores === "number"
                  ? currentLeaderboard[2].res_scores.toFixed(2)
                  : currentLeaderboard[2]?.res_scores}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
