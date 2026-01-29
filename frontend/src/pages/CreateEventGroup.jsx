import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createEventGroupAsync, fetchEventGroupsAsync } from "../actions/thunk/eventGroupAsyncActions";
import { createEventAsync } from "../actions/thunk/eventAsyncActions";
import { setNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";
import Modal from "../components/Modal";
import EventForm from "../components/EventForm";
import "../styles/components.css";
import "../styles/createEventGroup.css";
import e from "cors";

export default function CreateEventGroup() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const competition = useSelector((s) => s.competition?.currentCompetition);
  const eventsById = useSelector((s) => s.events?.byId || {});
  const eventGroups = useSelector((s) => s.eventGroups);

  // Local state: name + selected existing + draft events (not in redux until Save)
  const [name, setName] = useState("");
  const [selectedExistingIds, setSelectedExistingIds] = useState([]);
  const [draftEvents, setDraftEvents] = useState([]);

  // Modal for creating a new event (draft)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draftEventForm, setDraftEventForm] = useState({});

  useEffect(() => {
    if(competition && eventGroups?.allIds.length === 0){
      dispatch(fetchEventGroupsAsync(competition.id));
    }
  }, [competition, dispatch]);

  // All events already assigned to any group of the current competition
  const groupedEventIds = useMemo(() => {
    const set = new Set();
    const allIds = eventGroups?.allIds || [];
    const byId = eventGroups?.byId || {};
    const compId = competition?.id;
    for (const gid of allIds) {
      const g = byId[gid];
      if (g && g.competitionId === compId) {
        (g.eventIds || []).forEach((eid) => set.add(eid));
      }
    }
    return set;
  }, [eventGroups?.allIds, eventGroups?.byId, competition?.id]);

  // Existing events available to pick (not yet in any group)
  const availableEventIds = useMemo(() => {
    const eventIds = competition?.eventIds || [];
    return eventIds.filter((id) => !groupedEventIds.has(id) && !!eventsById[id]);
  }, [competition?.eventIds, groupedEventIds, eventsById]);

  const toggleExisting = (id) => {
    setSelectedExistingIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Save the draft event into local list (not redux) and close modal
  const handleCreateDraftEvent = (e) => {
    e.preventDefault();
    setDraftEvents((prev) => [...prev, draftEventForm]);
    setDraftEventForm({});
    setIsModalOpen(false);
  };

  const removeDraftEventAt = (idx) => {
    setDraftEvents((prev) => prev.filter((_, i) => i !== idx));
  };

  // Save group: 1) create draft events, 2) add group, 3) back to list
  const handleSaveGroup = async (e) => {
    e.preventDefault();
    if (!competition) {
      dispatch(setNotification({ message: t("notifications.noCompetition"), stateType: "error" }));
      return;
    }
    if (!name.trim()) {
      dispatch(setNotification({ message: t("eventGroups.enterName"), stateType: "error" }));
      return;
    }

    // Create draft events now (persist to redux)
    const newEventIds = [];
    for (const draft of draftEvents) {
      const payload = {
        ...draft,
        judges: [],
        divers: [],
        createdAt: new Date().toISOString(),
      };
      const result = await dispatch(createEventAsync(payload, competition.id));
      newEventIds.push(result.id);
    }

    const totalEventIds = [...selectedExistingIds, ...newEventIds];
    await dispatch(createEventGroupAsync({ competitionId: competition.id, name: name.trim(), description: "", eventIds: totalEventIds }));
    navigate("/event-groups");
  };

  const handleCancel = () => {
    const hasUnsaved =
      name.trim().length > 0 || selectedExistingIds.length > 0 || draftEvents.length > 0;
    if (hasUnsaved) {
      const ok = window.confirm(t("eventGroups.unsavedConfirm"));
      if (!ok) return;
    }
    navigate("/event-groups");
  };

  return (
    <div>
      <h1>{t("eventGroups.createNew")}</h1>

      <div className="event-group-editor-card">
        <form onSubmit={handleSaveGroup}>
          {/* Group name */}
          <div className="event-group-name-row">
            <label className="event-group-name-label">
              {t("eventGroups.groupName")}
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="form-input"
              />
            </label>
          </div>

          {/* Existing events picker */}
          <section className="event-group-section">
            <h3 className="event-group-section-title">
              {t("eventGroups.pickExistingEvents")}
            </h3>
            {availableEventIds.length === 0 ? (
              <p style={{ marginTop: 4 }}>{t("events.noEventsFound")}</p>
            ) : (
              <ul className="event-group-available-list">
                {availableEventIds.map((id) => {
                  const ev = eventsById[id];
                  const label =
                    ev?.eventName ||
                    ev?.eventNumber ||
                    `${ev?.eventType || t("eventForm.eventType")} ${ev?.eventNumber || ""}`;
                  const checked = selectedExistingIds.includes(id);
                  return (
                    <li key={id} className="event-group-available-item">
                      <label>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExisting(id)}
                        />{" "}
                        {label}
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Draft events */}
          <section className="event-group-section">
            <h3 className="event-group-section-title">
              {t("eventGroups.draftEvents")}
            </h3>
            {draftEvents.length === 0 ? (
              <p style={{ marginTop: 4 }}>
                {t("eventGroups.noDraftEvents")}
              </p>
            ) : (
              <ul className="event-group-draft-list">
                {draftEvents.map((ev, idx) => {
                  const label =
                    ev.eventName ||
                    ev.eventNumber ||
                    `${ev.eventType || t("eventForm.eventType")} ${ev.eventNumber || ""}`;
                  return (
                    <li key={idx} className="event-group-draft-item">
                      <span>{label}</span>
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => removeDraftEventAt(idx)}
                      >
                        {t("common.remove")}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="event-group-add-draft-btn">
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: "0.3rem 0"}}
                onClick={() => setIsModalOpen(true)}
              >
                {t("eventGroups.createAndAddEvent")}
              </button>
            </div>
          </section>

          {/* Footer buttons*/}
          <hr style={{ margin: "1rem 0" }} />

          <div className="event-group-footer">
            <button type="submit" className="btn-confirm">
              {t("common.save")}
            </button>
            <button
              type="button"
              className="btn-tertiary"
              onClick={handleCancel}
            >
              {t("common.cancel")}
            </button>
          </div>
        </form>
      </div>

      {/* Modal to compose a new draft event */}
      <Modal
        open={isModalOpen}
        title={t("eventGroups.createAndAddEvent")}
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleCreateDraftEvent}>
          <EventForm initialData={draftEventForm} onChange={setDraftEventForm} />
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button type="submit" className="btn-confirm">{t("common.add")}</button>
            <button
              type="button"
              className="btn-tertiary"
              onClick={() => setIsModalOpen(false)}
              style={{ marginLeft: "auto" }}
            >
              {t("common.cancel")}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
