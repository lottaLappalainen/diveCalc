import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  updateEventGroupAsync,
  deleteEventGroupAsync,
  removeEventFromGroupAsync,
  addEventToGroupAsync,
} from "../actions/thunk/eventGroupAsyncActions";
import { createEventAsync } from "../actions/thunk/eventAsyncActions";
import { useTranslation } from "react-i18next";
import Modal from "../components/Modal";
import EventForm from "../components/EventForm";
import "../styles/singleEventGroup.css";
import "../styles/components.css";
import "../styles/createEventGroup.css";
import {
  Trash2
} from "lucide-react";

export default function SingleEventGroup() {
  const { t } = useTranslation();
  const { groupId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const group = useSelector((s) => s.eventGroups?.byId?.[groupId]);
  const eventGroups = useSelector((s) => s.eventGroups);
  const eventsById = useSelector((s) => s.events?.byId || {});
  const competition = useSelector((s) => s.competition?.currentCompetition);
  const allCompetitionEventIds = useMemo(
    () => competition?.eventIds || [],
    [competition?.eventIds]
  );

  const [name, setName] = useState("");
  const [addingIds, setAddingIds] = useState([]);
  const [selectedGroupEventIds, setSelectedGroupEventIds] = useState([]);

  // Modal state for creating + attaching a brand-new event
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newEventForm, setNewEventForm] = useState({});

  useEffect(() => {
    if (group) setName(group.name || "");
  }, [group]);

  const groupEvents = useMemo(() => {
    const ids = group?.eventIds || [];
    return ids.map((id) => eventsById[id]).filter(Boolean);
  }, [group?.eventIds, eventsById]);

  // Events already assigned to ANY group in this competition
  const groupedEventIds = useMemo(() => {
    const set = new Set();
    (eventGroups?.allIds || []).forEach((gid) => {
      const g = eventGroups?.byId?.[gid];
      if (g && g.competitionId === competition?.id) {
        (g.eventIds || []).forEach((eid) => set.add(eid));
      }
    });
    return set;
  }, [eventGroups, competition?.id]);

  // Candidate events for adding: must be in competition AND not already assigned to any group
  const canPick = useMemo(() => {
    return allCompetitionEventIds
      .filter((id) => !!eventsById[id])
      .filter((id) => !groupedEventIds.has(id));
  }, [allCompetitionEventIds, eventsById, groupedEventIds]);

  if (!group || group.competitionId !== competition?.id) {
    return (
      <div>
        <p>{t("notifications.eventGroupNotFound")}</p>
        <button onClick={() => navigate("/event-groups")}>{t("common.back")}</button>
      </div>
    );
  }

  /** Toolbar: save everything (name + added events) */
  const handleSaveAll = async () => {
    if (!group) return;

    const trimmed = name.trim();
    const originalName = (group.name || "").trim();

    // 1) Save name if changed
    if (trimmed && trimmed !== originalName) {
      await dispatch(updateEventGroupAsync(group.id, { name: trimmed }));
    }

    // 2) Add selected existing events to group
    if (addingIds.length > 0) {
      for (const id of addingIds) {
        await dispatch(addEventToGroupAsync(group.id, id));
      }
      setAddingIds([]);
    }
  };

  const toggleAdd = (id) => {
    setAddingIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectedEvent = (id) => {
    setSelectedGroupEventIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRemoveSelected = async () => {
    if (selectedGroupEventIds.length === 0) return;
    const ok =
      window.confirm(
        t("eventGroups.confirmRemoveEvents") ||
          t("notifications.confirmDelete")
      );
    if (!ok) return;

    for (const id of selectedGroupEventIds) {
      await dispatch(removeEventFromGroupAsync(group.id, id));
    }
    setSelectedGroupEventIds([]);
  };

  const handleDeleteGroup = async () => {
    const ok = window.confirm(t("notifications.confirmDelete"));
    if (!ok) return;
    await dispatch(deleteEventGroupAsync(group.id));
    navigate("/event-groups");
  };

  // Create a brand-new event via modal, then attach to this group
  const handleCreateAndAttach = async (e) => {
    e.preventDefault();
    if (!competition) return;

    const payload = {
      ...newEventForm,
      judges: [],
      divers: [],
      createdAt: new Date().toISOString(),
    };

    // Create event
   const createdEvent = await dispatch(createEventAsync(payload, competition.id));
    // Attach to this group (reducer enforces uniqueness across groups)
    await dispatch(addEventToGroupAsync(group.id, createdEvent?.id));
    setNewEventForm({});
    setIsCreateOpen(false);
  };

  const saveDisabled =
    name.trim() === (group.name || "").trim() && addingIds.length === 0;

  return (
    <div>
      <h1>
        {t("eventGroups.title")}: {group.name}
      </h1>

      <div className="single-eg-card">
        {/* Group name */}
        <div className="single-eg-name-row">
          <label className="single-eg-name-label">
            {t("eventGroups.groupName")}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input"
            />
          </label>
        </div>

        {/* Toolbar: Save, Create & add event, Remove selected */}
        <div className="single-eg-toolbar">
          <div className="single-eg-toolbar-left">
            <button
              type="button"
              className="btn-confirm"
              onClick={handleSaveAll}
              disabled={saveDisabled}
            >
              {t("common.save")}
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsCreateOpen(true)}
            >
              {t("eventGroups.createAndAddEvent")}
            </button>
          </div>

          <div className="single-eg-toolbar-right">
            {selectedGroupEventIds.length > 0 && (
              <button
                type="button"
                className="btn-remove"
                onClick={handleRemoveSelected}
              >
                <Trash2 /> {t("common.deleteSelected")} ({selectedGroupEventIds.length})
              </button>
            )}
          </div>
        </div>

        {/* Events currently in the group */}
        <section className="single-eg-section">
          <h2 className="single-eg-section-title">
            {t("eventGroups.events")}
          </h2>
          {groupEvents.length === 0 ? (
            <p>{t("events.noEventsFound")}</p>
          ) : (
            <div className="single-eg-events-wrapper">
              <ul className="single-eg-events-list">
                {groupEvents.map((ev) => {
                  const label =
                    ev.eventName ||
                    ev.eventNumber ||
                    `${ev.eventType || t("eventForm.eventType")} ${
                      ev.eventNumber || ""
                    }`;
                  const checked = selectedGroupEventIds.includes(ev.id);
                  return (
                    <li key={ev.id} className="single-eg-event-item">
                      <label className="single-eg-event-main">
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectedEvent(ev.id)}
                        />
                        <Link
                          to={`/events/${encodeURIComponent(ev.id)}`}
                          className="single-eg-event-label"
                        >
                          {label}
                        </Link>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        {/* Add existing events to this group */}
        <section className="single-eg-section">
          <h3 className="single-eg-section-title">
            {t("eventGroups.addEvents")}
          </h3>
          {canPick.length === 0 ? (
            <p>{t("events.noEventsFound")}</p>
          ) : (
            <ul className="event-group-available-list">
              {canPick.map((id) => {
                const ev = eventsById[id];
                const label =
                  ev.eventName ||
                  ev.eventNumber ||
                  `${ev.eventType || t("eventForm.eventType")} ${
                    ev.eventNumber || ""
                  }`;
                const checked = addingIds.includes(id);
                return (
                  <li key={id} className="event-group-available-item">
                    <label>
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={checked}
                        onChange={() => toggleAdd(id)}
                      />{" "}
                      {label}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Footer: Back + Delete group */}
        <div className="single-eg-footer">
          <button
            type="button"
            className="btn-back"
            onClick={() => navigate("/event-groups")}
          >
            {t("common.back")}
          </button>
          <button
            type="button"
            className="btn-remove"
            onClick={handleDeleteGroup}
          >
            {t("common.delete")}
          </button>
        </div>
      </div>

      {/* Modal: create + attach new event */}
      <Modal
        open={isCreateOpen}
        title={t("eventGroups.createAndAddEvent")}
        onClose={() => setIsCreateOpen(false)}
      >
        <form onSubmit={handleCreateAndAttach}>
          <EventForm initialData={newEventForm} onChange={setNewEventForm} />
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button type="submit" className="btn-confirm">
              {t("common.add")}
            </button>
            <button
              type="button"
              className="btn-tertiary"
              onClick={() => setIsCreateOpen(false)}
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
