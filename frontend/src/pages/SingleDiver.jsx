import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { updateEvent } from "../actions/eventActions";
import { setNotification } from "../actions/notificationActions";
import { fetchParticipantResults } from "../actions/resultActions";
import DiveForm from "../components/DiveForm";
import { useTranslation } from "react-i18next";
import { useState, useEffect, useMemo } from "react";
import { makeDiveKey } from "../actions/diveActions";
import {
  loadDivesForDiverAsync,
  saveDivesForDiverAsync,
} from "../actions/thunk/diveAsyncActions";

export default function SingleDiver() {
  const { id: diverId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const eventId = searchParams.get("eventId");
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const event = useSelector((state) => state.events.byId?.[eventId] || null);
  const diver =
    event?.divers?.find((d) => String(d.id) === String(diverId)) || null;
  const results = event?.results?.[diverId] || null;

  const diveKey = useMemo(
    () => (eventId && diverId ? makeDiveKey(eventId, diverId) : null),
    [eventId, diverId]
  );
  const storedDives =
    useSelector((state) =>
      diveKey ? state.dives?.byKey?.[diveKey] || [] : []
    ) || [];

  const [checkboxes, setCheckboxes] = useState({
    outsideCompetition: false,
    withdrew: false,
    disqualified: false,
  });

  useEffect(() => {
    if (diver) {
      setCheckboxes({
        outsideCompetition: !!diver.outsideCompetition,
        withdrew: !!diver.withdrew,
        disqualified: !!diver.disqualified,
      });
    }
  }, [diver]);

  useEffect(() => {
    if (diverId) {
      dispatch(fetchParticipantResults(diverId));
    }
  }, [dispatch, diverId]);

  useEffect(() => {
    if (eventId && diverId) {
      dispatch(loadDivesForDiverAsync(eventId, diverId));
    }
  }, [dispatch, eventId, diverId]);

  if (!event || !diver) {
    return (
      <div>
        <h1>{t("diver.title")}</h1>
        <p>{t("diver.notFound")}</p>
        <Link to="/events">{t("diver.back")}</Link>
      </div>
    );
  }

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setCheckboxes((prev) => ({ ...prev, [name]: checked }));
  };

  const handleCheckboxSubmit = () => {
    const updatedDivers = event.divers.map((d) =>
      String(d.id) === String(diver.id) ? { ...d, ...checkboxes } : d
    );

    dispatch(updateEvent(event.id, { divers: updatedDivers }));

    dispatch(
      setNotification({
        message: t("notifications.statusUpdated"),
        stateType: "success",
      })
    );
  };

  const handleDivesSubmit = async (dives) => {
    const saved = await dispatch(saveDivesForDiverAsync(eventId, diverId, dives));
    const updatedDivers = event.divers.map((d) =>
      String(d.id) === String(diver.id) ? { ...d, dives: saved } : d
    );

    dispatch(updateEvent(event.id, { divers: updatedDivers }));

    dispatch(
      setNotification({
        message: t("notifications.divesSaved"),
        stateType: "success",
      })
    );
  };

  const totalPoints = results?.totalPoints ?? 0;
  const placement = results?.placement ?? "-";
  const initialDives = storedDives.length > 0 ? storedDives : diver.dives || [];

  const startNumber = diver.order ?? diver.startNumber ?? t("diver.orderNotSet");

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

      <div className="single-diver-page" style={{ padding: 16 }}>
        <div className="nav-menu-container">
          <button
            className="nav-menu-link"
            onClick={() => navigate(`/events/${eventId}?tab=info`)}
          >
            {t("common.eventInfo")}
          </button>

          <button
            className="nav-menu-link active"
            onClick={() => navigate(`/diver/${diverId}?eventId=${eventId}`)}
          >
            {t("divers.title")}
          </button>

          <button
            className="nav-menu-link"
            onClick={() => navigate(`/events/${eventId}?tab=judges`)}
          >
            {t("judges.title")}
          </button>

          <button
            className="nav-menu-link"
            onClick={() => navigate(`/events/${eventId}?tab=rules`)}
          >
            {t("competition.rules")}
          </button>
        </div>

        <div className="diver-page-sections">
          <div className="diver-info-container container">
            <h2 className="form-section-heading">{t("diver.title")}</h2>

            <div className="form-group">
              <label className="form-label">{t("diver.event")}</label>
              <input
                type="text"
                className="form-input"
                value={event.eventName || event.eventType}
                readOnly
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t("diver.diver")}</label>
              <select
                className="form-select"
                value={diver.id}
                onChange={(e) =>
                  navigate(`/diver/${e.target.value}?eventId=${event.id}`)
                }
              >
                {event.divers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.lastName} {d.firstName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t("diver.startNumber")}</label>
              <input
                type="text"
                className="form-input"
                value={startNumber}
                readOnly
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t("diver.totalPoints")}</label>
              <input
                type="text"
                className="form-input"
                value={totalPoints.toFixed(2)}
                readOnly
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t("diver.rank")}</label>
              <input
                type="text"
                className="form-input"
                value={placement}
                readOnly
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <input
                  type="checkbox"
                  name="outsideCompetition"
                  checked={checkboxes.outsideCompetition}
                  onChange={handleCheckboxChange}
                />{" "}
                {t("diver.outsideCompetition")}
              </label>

              <label className="form-label">
                <input
                  type="checkbox"
                  name="withdrew"
                  checked={checkboxes.withdrew}
                  onChange={handleCheckboxChange}
                />{" "}
                {t("diver.withdrew")}
              </label>

              <label className="form-label">
                <input
                  type="checkbox"
                  name="disqualified"
                  checked={checkboxes.disqualified}
                  onChange={handleCheckboxChange}
                />{" "}
                {t("diver.disqualified")}
              </label>
            </div>

            <div className="form-group" style={{ marginTop: "8px" }}>
              <button type="button" className="btn-primary" onClick={handleCheckboxSubmit}>
                {t("common.submit")}
              </button>
            </div>
          </div>

          <div className="dive-form-container container">
            <DiveForm
              eventId={event.id}
              onSubmit={handleDivesSubmit}
              initialDives={initialDives}
            />
          </div>
        </div>

        {results?.perRound?.length ? (
          <>
            <h3 className="form-heading">{t("diver.roundResults")}</h3>
            <ul className="list-item">
              {results.perRound.map((r) => (
                <li key={r.round}>
                  {t("diver.round")} {r.round}: {r.score.toFixed(2)}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
