import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  updateEventAsync,
  deleteEventAsync,
} from "../actions/thunk/eventAsyncActions";
import { setNotification } from "../actions/notificationActions";
import EventForm from "../components/EventForm";
import EventDivers from "../components/EventDivers";
import EventJudges from "../components/EventJudges";
import EventRules from "../components/EventRules";
import CheckEvent from "../components/CheckEvent";
import { useTranslation } from "react-i18next";
// import { getEventRules } from "../utils/getEventRules";

export default function SingleEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const event = useSelector((s) => {
    const eventsById = s.events?.byId || {};
    const comp = s.competition?.currentCompetition;
    const eventIds = Array.isArray(comp?.eventIds)
      ? comp.eventIds.map(String)
      : [];
    const belongsToCompetition = eventIds.includes(String(id));
    const ev =
      eventsById[String(id)] ??
      eventsById[id] ??
      eventsById[Number(id)] ??
      null;
    if (ev && (belongsToCompetition || eventIds.length === 0)) return ev;
    return belongsToCompetition ? ev : null;
  });

  // const rulesData = useSelector((s) => s.rules?.rulesData || null);
  const [formData, setFormData] = useState({});
  const [activeTab, setActiveTab] = useState("info");
  // const [checkStatus, setCheckStatus] = useState(null);

  useEffect(() => {
    if (event) setFormData(event);
  }, [event]);

  if (!event) {
    return (
      <div style={{ padding: 16 }}>
        <p>{t("notifications.eventNotFound")}</p>
        <button className="btn-back" onClick={() => navigate("/events")}>
          {t("common.backToEvents")}
        </button>
      </div>
    );
  }

  const handleModify = async (e) => {
    e.preventDefault();
    // You may want to validate or update event here
    await dispatch(updateEventAsync(event.id, formData));
    dispatch(
      setNotification({
        message: t("notifications.eventUpdated"),
        stateType: "success",
      })
    );
    navigate("/events");
  };

  const handleDelete = async () => {
    if (!window.confirm(t("notifications.confirmDeleteEvent"))) return;
    await dispatch(deleteEventAsync(event.id));
    dispatch(
      setNotification({
        message: t("notifications.eventDeleted"),
        stateType: "success",
      })
    );
    navigate("/events");
  };

  return (
    <div style={{ padding: 16 }}>
      <button
        type="button"
        className="btn-back"
        onClick={() => navigate("/events")}
        style={{ marginBottom: 16 }}
      >
        {t("common.backToEvents")}
      </button>

      <h1 className="header">{event.eventName || t("common.event")}</h1>

      <div className="nav-menu-container">
        <button
          className={`nav-menu-link ${activeTab === "info" ? "active" : ""}`}
          onClick={() => setActiveTab("info")}
        >
          {t("common.eventInfo")}
        </button>
        <button
          className={`nav-menu-link ${activeTab === "divers" ? "active" : ""}`}
          onClick={() => setActiveTab("divers")}
        >
          {t("divers.title")}
        </button>
        <button
          className={`nav-menu-link ${activeTab === "judges" ? "active" : ""}`}
          onClick={() => setActiveTab("judges")}
        >
          {t("judges.title")}
        </button>
        <button
          className={`nav-menu-link ${activeTab === "rules" ? "active" : ""}`}
          onClick={() => setActiveTab("rules")}
        >
          {t("competition.rules")}
        </button>
      </div>

      <div className="container" style={{ padding: 24 }}>
        {activeTab === "info" && (
          <form onSubmit={handleModify}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <h2 className="form-section-heading">
                {t("common.generalInformation")}
              </h2>

              <CheckEvent event={event} className="btn-check" />
            </div>

            <EventForm initialData={formData} onChange={setFormData} />

            <div style={{ marginTop: 16 }}>
              <button type="submit" className="btn-primary">
                {t("common.modifyEvent")}
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="btn-remove"
                style={{ marginLeft: 12 }}
              >
                {t("common.deleteEvent")}
              </button>
            </div>
          </form>
        )}

        {activeTab === "divers" && <EventDivers event={event} />}
        {activeTab === "judges" && <EventJudges event={event} />}
        {activeTab === "rules" && <EventRules event={event} />}
      </div>
    </div>
  );
}
