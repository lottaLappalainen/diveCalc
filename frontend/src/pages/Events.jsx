import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { I18nContext, useTranslation } from "react-i18next";
import { useEffect, useState, useMemo } from "react";
import { setNotification } from "../actions/notificationActions";
import EventForm from "../components/EventForm";
import {
  createEventAsync,
  deleteEventAsync,
} from "../actions/thunk/eventAsyncActions";
import { getEventRules } from "../utils/getEventRules";
import { validateEvent } from "../utils/validateEvent";
import "../styles/components.css";
import { Search, Trash2 } from "lucide-react";

export default function Events() {
  const dispatch = useDispatch();
  const competition = useSelector((s) => s.competition?.currentCompetition);
  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = useMemo(() => Object.values(eventsById), [eventsById]);
  const { t, i18n } = useTranslation();
  const { rulesData } = useSelector((s) => s.rules || {});

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({});
  const [selectedEvents, setSelectedEvents] = useState(new Set());

  const [search, setSearch] = useState("");
  const [filteredEvents, setFilteredEvents] = useState([]);

  const [checkResults, setCheckResults] = useState({});

  console.log("Events rendered", events);
  useEffect(() => {
    if (!search.trim()) setFilteredEvents(events);
    else {
      const s = search.toLowerCase();
      setFilteredEvents(
        events.filter(
          (ev) =>
            (ev.eventName && ev.eventName.toLowerCase().includes(s)) ||
            (ev.eventNumber &&
              String(ev.eventNumber).toLowerCase().includes(s)) ||
            (ev.eventType && ev.eventType.toLowerCase().includes(s)) ||
            (ev.category && ev.category.toLowerCase().includes(s))
        )
      );
    }
  }, [search, events]);

  const toggleSelection = (id) => {
    setSelectedEvents((prev) => {
      const updated = new Set(prev);
      updated.has(id) ? updated.delete(id) : updated.add(id);
      return updated;
    });
  };

  const deleteSelected = async () => {
    if (selectedEvents.size === 0) return;

    for (const id of selectedEvents) {
      await dispatch(deleteEventAsync(id));
    }
    setSelectedEvents(new Set());

    dispatch(
      setNotification({
        message: t("notifications.eventDeleted"),
        stateType: "success",
      })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!competition) {
      dispatch(
        setNotification({
          message: t("notifications.noCompetition"),
          stateType: "error",
        })
      );
      return;
    }

    if (formData.startTime && formData.endTime) {
      const start = new Date(formData.startTime);
      const end = new Date(formData.endTime);

      if (end.getTime() < start.getTime()) {
        dispatch(
          setNotification({
            message: t("notifications.endBeforeStart"),
            stateType: "error",
          })
        );
        return;
      }
    }

    const categoryLabel = formData.category;
    console.log(
      "example rulesdata",
      rulesData,
      "example categoryLabel",
      categoryLabel,
      "language",
      i18n.language
    );
    const frozenRules = getEventRules(rulesData, categoryLabel, i18n.language);

    const eventData = {
      ...formData,
      judges: [],
      divers: [],
      createdAt: new Date().toISOString(),
      rulesetData: frozenRules || null,
      startTime: formData.startTime
        ? new Date(formData.startTime).toISOString()
        : null,
      endTime: formData.endTime
        ? new Date(formData.endTime).toISOString()
        : null,
    };

    await dispatch(createEventAsync(eventData, competition.id));

    dispatch(
      setNotification({
        message: t("notifications.eventAdded"),
        stateType: "success",
      })
    );

    setFormData({});
    setShowForm(false);
  };

  const checkAllEvents = () => {
    const results = {};
    events.forEach((ev) => {
      const errors = validateEvent(ev, rulesData, t);
      results[ev.id] = errors.length === 0 ? "ok" : "fail";
    });
    setCheckResults(results);
    dispatch(
      setNotification({
        message: t("checkEvent.checkedAll"),
        stateType: "success",
      })
    );
  };

  return (
    <div>
      <h1 className="header">{t("navbar.events")}</h1>
      <div className="container">
        {!showForm && (
          <button
            className="btn-add"
            onClick={() => setShowForm(true)}
            style={{ textAlign: "center" }}
          >
            {t("navbar.createEvent")}
          </button>
        )}

        {!showForm && (
          <>
            <button
              className="btn-check"
              onClick={checkAllEvents}
              style={{ marginLeft: "1em" }}
            >
              {t("checkEvent.checkAll")}
            </button>

            <div
              className="search-input-container"
              style={{
                display: "inline-block",
                marginLeft: "1em",
                marginBottom: "24px",
              }}
            >
              <input
                type="text"
                placeholder={t("common.search")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ paddingRight: "2.5rem", borderRadius: "20px" }}
              />
              <span
                className="search-icon"
                style={{
                  position: "absolute",
                  right: "10px",
                  color: "#0195FF",
                  pointerEvents: "none",
                  fontSize: "1rem",
                  top: "10px",
                }}
              >
                <Search />
              </span>
            </div>
          </>
        )}

        {selectedEvents.size > 0 && (
          <button
            className="btn-remove"
            onClick={deleteSelected}
            style={{ marginLeft: "1em" }}
          >
            <Trash2 /> {t("common.deleteSelected")} ({selectedEvents.size})
          </button>
        )}

        {showForm && (
          <form onSubmit={handleSubmit} style={{ marginTop: "1em" }}>
            <h2
              className="form-section-heading"
              style={{ textAlign: "left", marginBottom: "1.5rem" }}
            >
              {t("createEvent.submit")}
            </h2>
            <div>
              <EventForm initialData={formData} onChange={setFormData} />
            </div>
            <div
              style={{
                marginTop: "2rem",
                display: "flex",
                justifyContent: "flex-start",
                gap: "1rem",
              }}
            >
              <button
                type="button"
                className="btn-tertiary"
                style={{
                  width: "180px",
                  textAlign: "center",
                  borderRadius: "8px",
                }}
                onClick={() => {
                  setShowForm(false);
                  setFormData({});
                }}
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                className="btn-add"
                style={{
                  width: "180px",
                  textAlign: "center",
                  borderRadius: "8px",
                }}
              >
                {t("common.submit")}
              </button>
            </div>
          </form>
        )}

        {!showForm &&
          (filteredEvents.length === 0 ? (
            <p>{t("events.noEventsFound")}</p>
          ) : (
            <ul>
              {filteredEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="list-item"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background:
                      checkResults[ev.id] === "ok"
                        ? "#c8f7c5"
                        : checkResults[ev.id] === "fail"
                        ? "#f7c5c5"
                        : "transparent",
                  }}
                >
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={selectedEvents.has(ev.id)}
                    onChange={() => toggleSelection(ev.id)}
                  />

                  <Link to={`/events/${encodeURIComponent(ev.id)}`}>
                    {ev.eventName ||
                      ev.eventNumber ||
                      `${ev.eventType || t("eventForm.eventType")} ${
                        ev.eventNumber || ""
                      }`}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </div>
  );
}
