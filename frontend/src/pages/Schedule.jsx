import { useState, useMemo, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { createEventAsync, updateEventAsync, deleteEventAsync, loadEventsForCompetitionAsync } from "../actions/thunk/eventAsyncActions";
import { useTranslation } from "react-i18next";
import { toDateTimeLocal, formatTime, fromDateTimeLocal } from "../utils/date";
import {
  Search,
  Trash2,
  SquarePen
} from "lucide-react";
import EventForm from "../components/EventForm";
import "../styles/components.css";
import "../styles/schedule.css";
import Modal from "../components/Modal";
import { getEventRules } from "../utils/getEventRules";
import PrimaryButton from "../components/ui/PrimaryButton";
import Pagination from "../components/ui/Pagination";

export default function Schedule() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({});
  const [search, setSearch] = useState("");
  const [selectedEvents, setSelectedEvents] = useState(new Set());
  const [filteredEvents, setFilteredEvents] = useState([]);
  const { rulesData } = useSelector((s) => s.rules || {});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const competition = useSelector((s) => s.competition?.currentCompetition);

  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = useMemo(() => Object.values(eventsById), [eventsById]);
  const [editingId, setEditingId] = useState(null);
  const [draftTimes, setDraftTimes] = useState({ startTime: "", endTime: "" });

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    if (competition?.id && events.length === 0) dispatch(loadEventsForCompetitionAsync(competition.id));
  }, [competition?.id, dispatch]);

  const sortEventFunction = (events) => {
    const sorted = [...events].sort((a, b) => {
      const timeA = a.startTime || "";
      const timeB = b.startTime || "";
      return timeA.localeCompare(timeB);
    });
    //console.log("Sorted events:", sorted);
    return sorted;
  }

  useEffect(() => {
    if (!search.trim()) setFilteredEvents(sortEventFunction(events));
    else {
      const s = search.toLowerCase();
      const filtered = events.filter(
        ev =>
            (ev.eventName && ev.eventName.toLowerCase().includes(s)) ||
            (ev.eventNumber && String(ev.eventNumber).toLowerCase().includes(s)) ||
            (ev.eventType && ev.eventType.toLowerCase().includes(s)) ||
            (ev.category && ev.category.toLowerCase().includes(s))
      );
      const sortedFiltered = sortEventFunction(filtered);
      setFilteredEvents(sortedFiltered);
    }
    setCurrentPage(1);
  }, [search, events]);

  const totalEvents = filteredEvents.length;
  const totalPages = Math.max(1, Math.ceil(totalEvents / pageSize));

  // Slice events for current page
  const pagedEvents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEvents.slice(start, start + pageSize);
  }, [filteredEvents, currentPage, pageSize]);

  useEffect(() => {
    const newTotalPages = Math.max(1, Math.ceil(totalEvents / pageSize));
    if (currentPage > newTotalPages) {
      setCurrentPage(newTotalPages);
    }
  }, [totalEvents, pageSize, currentPage]);

  const toggleSelection = (id) => {
    setSelectedEvents((prev) => {
      const updated = new Set(prev);
      updated.has(id) ? updated.delete(id) : updated.add(id);
      return updated;
    });
  };

  const deleteSelected = async () => {
    if (selectedEvents.size === 0) return;

    if (window.confirm(t("notifications.confirmDeleteEvents"))) {
      for (const id of selectedEvents) {
        await dispatch(deleteEventAsync(id));
      }
    }
    setSelectedEvents(new Set());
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
    const frozenRules = getEventRules(rulesData, categoryLabel, i18n.language);

    const eventData = {
      ...formData,
      judges: [],
      divers: [],
      createdAt: new Date().toISOString(),
      rulesetData: frozenRules || null,
      startTime: formData.startTime ? new Date(formData.startTime).toISOString() : null,
      endTime: formData.endTime ? new Date(formData.endTime).toISOString() : null,
    };

    await dispatch(createEventAsync(eventData, competition.id));

    setFormData({});
    setShowForm(false);
    setIsModalOpen(false);
  };

  const beginEdit = (event) => {
    setEditingId(event.id);
    setDraftTimes({
      startTime: event.startTime || "",
      endTime: event.endTime || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraftTimes({ startTime: "", endTime: "" });
  };

  const confirmEdit = (event) => {
    dispatch(updateEventAsync(event.id, {
      startTime: draftTimes.startTime,
      endTime: draftTimes.endTime,
    }));
    setEditingId(null);
  };

  const handleDelete = (event) => {
    const ok = window.confirm(t("notifications.confirmDeleteEvent"));
    if (!ok) return;
    dispatch(deleteEventAsync(event.id));
  };

  return (
    <div>
      <h1>{t("navbar.schedule")}</h1>
      <div className="schedule-card">
        <div className="schedule-header-row">
          <div className="schedule-title">{t("schedule.timeTable")}</div>
        </div>

        <div className="schedule-toolbar">
          {/* Left side: Add event + search */}
          <div className="schedule-toolbar-left">
            <button
              className={showForm ? "btn-tertiary" : "btn-add"}
              onClick={() => setIsModalOpen(true)}
            >
              {showForm ? t("common.cancel") : t("navbar.createEvent")}
            </button>

            {!showForm && (
              <>
                <div className="search-input-container">
                  <span className="search-icon">
                    <Search />
                  </span>
                  <input
                    type="text"
                    placeholder={t("common.search")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="form-input"
                  />
                </div>
              </>
            )}
          </div>
          {/* Right side: Remove selected */}
          {selectedEvents.size > 0 && (
            <button className="schedule-remove-selected" onClick={deleteSelected} disabled={selectedEvents.size === 0}>
              <Trash2 /> {t("common.deleteSelected")} ({selectedEvents.size})
            </button>
          )}
        </div>

        

        {/* Modal to compose a new event */}
        <Modal
          open={isModalOpen}
          title={t("events.createEvent")}
          onClose={() => setIsModalOpen(false)}
        >
          <form onSubmit={handleSubmit}>
            <EventForm initialData={formData} onChange={setFormData} />
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <PrimaryButton className="btn-add" type="submit">
                {t("common.add")}
              </PrimaryButton>
              <button
                type="button"
                className={"btn-tertiary"}
                onClick={() => setIsModalOpen(false)}
                style={{ marginLeft: "auto" }}
              >
                {t("common.cancel")}
              </button>
            </div>
          </form>
        </Modal>

        {!showForm && (filteredEvents.length === 0 ? (
          <p>{t("events.noEventsFound")}</p>
        ) : (
            <div className="schedule-table-wrapper">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th></th>
                    <th>{t("schedule.name")}</th>
                    <th>{t("schedule.startTime")}</th>
                    <th>{t("schedule.endTime")}</th>
                    <th>{t("schedule.eventNumber")}</th>
                    <th>{t("schedule.type")}</th>
                    <th>{t("schedule.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedEvents.map((event) => {
                    const isEditing = editingId === event.id;
                    const eventUrl = `/events/${encodeURIComponent(event.id)}`;
                    return (
                      <tr 
                        key={event.id}
                        className="schedule-row"
                        onClick={() => {
                          if (!isEditing) navigate(eventUrl);
                        }}
                      >
                        <td style={{alignContent:"baseline"}}>
                          <input
                            type="checkbox"
                            className="checkbox"
                            checked={selectedEvents.has(event.id)}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleSelection(event.id)}
                            style={{marginRight: "0"}}
                          />
                        </td>
                        <td>
                          {event.eventName}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="datetime-local"
                              value={toDateTimeLocal(draftTimes.startTime)}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) =>
                                setDraftTimes((draftTimes) => ({
                                  ...draftTimes,
                                  startTime: fromDateTimeLocal(e.target.value),
                                }))
                              }
                            />
                          ) : (
                            formatTime(event.startTime)
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="datetime-local"
                              value={toDateTimeLocal(draftTimes.endTime)}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) =>
                                setDraftTimes((draftTimes) => ({
                                  ...draftTimes,
                                  endTime: fromDateTimeLocal(e.target.value),
                                }))
                              }
                            />
                          ) : (
                            formatTime(event.endTime)
                          )}
                        </td>
                        <td>{event.eventNumber}</td>
                        <td>{event.eventType}</td>
                        <td className="schedule-actions-cell">
                          {isEditing ? (
                            <>
                              <button 
                                type="button" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  confirmEdit(event);
                                }} 
                                className="btn-confirm">
                                {t("common.confirm")}
                              </button>
                              <br />
                              <button 
                                type="button" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cancelEdit();
                                }} 
                                className="btn-tertiary">
                                {t("common.cancel")}
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                type="button" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  beginEdit(event);
                                }} 
                                className="btn-secondary">
                                <SquarePen />
                              </button>
                              <br />
                              <button 
                                type="button" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(event);
                                }} 
                                className="btn-remove">
                                <Trash2 />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalItems={totalEvents}
                onPageChange={setCurrentPage}
                previousLabel={t("common.previousPage")}
                nextLabel={t("common.nextPage")}
                noEntriesLabel={t("schedule.noEntries")}
                rangeLabel={(from, to, total) =>
                  t("schedule.showingEntries", { from, to, total })
                }
              />
            </div>
        ))}
      </div>
    </div>
  );
}
