import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

export default function LeaderboardControl() {
  const { t } = useTranslation();
  const [selectedEventId, setSelectedEventId] = useState("");

  // Get events from Redux store
  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = Object.values(eventsById);

  useEffect(() => {
    // Load saved event ID
    const saved = localStorage.getItem("publicLeaderboardEventId");
    if (saved) {
      setSelectedEventId(saved);
    }
  }, []);

  const handleEventChange = (e) => {
    const eventId = e.target.value;
    setSelectedEventId(eventId);
    // Automatically save to localStorage when event is selected
    if (eventId) {
      localStorage.setItem("publicLeaderboardEventId", eventId);
    }
  };

  const handleOpenDisplay = () => {
    if (selectedEventId) {
      window.open(
        "/public-leaderboard",
        "_blank",
        "fullscreen=yes,scrollbars=no,menubar=no,toolbar=no,location=no,status=no"
      );
    } else {
      alert(
        t("publicDisplay.selectEventToDisplay", "Please select an event first.")
      );
    }
  };

  const selectedEvent = events.find((ev) => ev.id === Number(selectedEventId));

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>{t("publicDisplay.showLiveResults")}</h2>

      <div
        style={{
          marginTop: "20px",
          padding: "20px",
          backgroundColor: "#f5f5f5",
          borderRadius: "8px",
        }}
      >
        <h3>
          {t("publicDisplay.selectEventToDisplay", "Select Event to Display")}
        </h3>

        <div style={{ marginTop: "15px" }}>
          <label
            htmlFor="event-select"
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "bold",
            }}
          >
            {t("publicDisplay.event", "Event:")}
          </label>
          <select
            id="event-select"
            value={selectedEventId}
            onChange={handleEventChange}
            style={{
              padding: "10px",
              fontSize: "16px",
              width: "100%",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          >
            <option value="">
              {t("publicDisplay.selectAnEvent", "-- Select an event --")}
            </option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.eventName || `Event ${event.eventNumber || event.id}`}
                {event.eventCategory ? ` - ${event.eventCategory}` : ""}
              </option>
            ))}
          </select>
        </div>

        {selectedEvent && (
          <div
            style={{
              marginTop: "15px",
              padding: "10px",
              backgroundColor: "#e3f2fd",
              borderRadius: "4px",
            }}
          >
            <strong>
              {t("publicDisplay.selectedEvent", "Selected Event:")}
            </strong>
            <p style={{ margin: "5px 0" }}>
              {selectedEvent.eventName ||
                `Event ${selectedEvent.eventNumber || selectedEvent.id}`}
            </p>
            {selectedEvent.eventCategory && (
              <p style={{ margin: "5px 0" }}>
                <strong>{t("publicDisplay.category", "Category:")} </strong>
                {selectedEvent.eventCategory}
              </p>
            )}
          </div>
        )}

        <div style={{ marginTop: "20px" }}>
          <button
            onClick={handleOpenDisplay}
            disabled={!selectedEventId}
            style={{
              padding: "12px 24px",
              fontSize: "16px",
              backgroundColor: selectedEventId ? "#2196f3" : "#ccc",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: selectedEventId ? "pointer" : "not-allowed",
              fontWeight: "bold",
              width: "100%",
            }}
          >
            🖥️ {t("publicDisplay.openPublicDisplay", "Open Public Display")}
          </button>
        </div>
      </div>
    </div>
  );
}
