import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch, shallowEqual } from "react-redux";
import { useState, useMemo, useEffect, use } from "react";
import ParticipantForm from "../components/ParticipantForm";
import {
  updateParticipantAsync,
  deleteParticipantAsync,
} from "../actions/thunk/participantAsyncActions";
import {
  addDiverToEventAsync,
  fetchDiversByParticipantAsync,
} from "../actions/thunk/eventDiversAsyncActions";
import { setNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";
import { checkAge } from "../utils/checkAge";

export default function SingleParticipant() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const participant = useSelector(
    (state) =>
      (state.participants.participants || []).find(
        (p) => String(p.id) === String(id)
      ),
    shallowEqual
  );

  useEffect(() => {
    if (participant) {
      dispatch(fetchDiversByParticipantAsync(participant?.id));
    } else {
      navigate("/participants");
    }
  }, [dispatch, participant?.id]);

  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = useMemo(() => Object.values(eventsById), [eventsById]);

  const [formData, setFormData] = useState(participant || {});
  const [selectedEvent, setSelectedEvent] = useState("");

  const participantEvents = useMemo(
    () =>
      events.filter((ev) =>
        (ev.divers || []).some(
          (d) => String(d.participantId) === String(participant?.id)
        )
      ),
    [events, participant]
  );

  if (!participant) {
    return <p>{t("participants.notFound")}</p>;
  }

  const handleModify = async (e) => {
    e.preventDefault();
    await dispatch(updateParticipantAsync(participant.id, formData));
  };

  const handleDelete = async () => {
    if (window.confirm(t("participants.confirmDelete"))) {
      await dispatch(deleteParticipantAsync(participant.id));
      navigate("/participants");
    }
  };

  const handleAddToEvent = async () => {
    if (!selectedEvent) {
      dispatch(
        setNotification({
          message: t("participants.selectEventFirst"),
          stateType: "error",
        })
      );
      return;
    }

    const event = events.find((e) => String(e.id) === String(selectedEvent));
    if (!event) {
      dispatch(
        setNotification({
          message: t("participants.eventNotFound"),
          stateType: "error",
        })
      );
      return;
    }

    if (!checkAge(participant, event)) {
      dispatch(
        setNotification({
          message: t("notifications.invalidAge"),
          stateType: "error",
        })
      );
      return;
    }

    const alreadyAdded = (event.divers || []).some(
      (d) => String(d.id) === String(participant.id)
    );
    if (alreadyAdded) {
      dispatch(
        setNotification({
          message: t("participants.alreadyInEvent"),
          stateType: "error",
        })
      );
      return;
    }

    await dispatch(addDiverToEventAsync(event.id, participant.id));

    dispatch(
      setNotification({
        message: t("participants.addedToEvent", {
          event: event.eventName || event.name,
        }),
        stateType: "success",
      })
    );
  };

  return (
    <div>
      <h1>
        {participant.firstName} {participant.lastName}{" "}
        {participant.birthMonth && participant.birthYear
          ? `(${participant.birthMonth}/${participant.birthYear})`
          : ""}
      </h1>
      <form onSubmit={handleModify}>
        <ParticipantForm initialData={formData} onChange={setFormData} />
        <div style={{ marginTop: "1rem", marginBottom: "1.5rem" }}>
          <button type="submit" className="btn-primary">
            {t("participants.modify")}
          </button>{" "}
          <button type="button" className="btn-remove" onClick={handleDelete}>
            {t("participants.delete")}
          </button>
        </div>
      </form>
      <hr />
      <h2>{t("participants.addToEventTitle")}</h2>
      {events.length === 0 ? (
        <p>{t("participants.noEvents")}</p>
      ) : (
        <div>
          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
          >
            <option value="">{t("participants.selectEventPlaceholder")}</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.eventName ||
                  ev.name ||
                  t("participants.eventUnnamed", { id: ev.id })}
              </option>
            ))}
          </select>
          <button
            onClick={handleAddToEvent}
            className="btn-primary"
            style={{ marginLeft: "0.5rem", marginBottom: "1.5rem" }}
          >
            {t("participants.addToEventButton")}
          </button>
        </div>
      )}
      <hr />
      <h2>{t("participants.eventsTitle")}</h2>
      {participantEvents.length > 0 ? (
        <ul>
          {participantEvents.map((ev) => (
            <li key={ev.id}>
              <button
                type="button"
                onClick={() =>
                  navigate(`/diver/${participant.id}?eventId=${ev.id}`)
                }
              >
                {ev.eventName ||
                  ev.name ||
                  t("participants.eventUnnamed", { id: ev.id })}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("participants.noEventsYet")}</p>
      )}
    </div>
  );
}
