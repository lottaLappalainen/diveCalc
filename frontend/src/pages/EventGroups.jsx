import { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchEventGroupsAsync } from "../actions/thunk/eventGroupAsyncActions.js";
import Pagination from "../components/ui/Pagination";
import "../styles/components.css";
import "../styles/eventGroups.css";
import {
  Search,
  Trash2,
} from "lucide-react";
import { deleteEventGroupAsync } from "../actions/thunk/eventGroupAsyncActions.js";

export default function EventGroups() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const competition = useSelector((s) => s.competition?.currentCompetition);
  const competitionId = competition?.id;
  const groupsById = useSelector((s) => s.eventGroups?.byId || {});
  const allGroupIds = useSelector((s) => s.eventGroups?.allIds || []);

  // Selected groups for deletion
  const [selectedEventGroups, setSelectedEventGroups] = useState(new Set());
  // Search state
  const [search, setSearch] = useState("");
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Fetch groups on mount
  useEffect(() => {
    if (competitionId && allGroupIds.length === 0) {
      dispatch(fetchEventGroupsAsync(competitionId));
    }
  }, [dispatch, competitionId]);

  // Only groups belonging to current competition
  const allGroupsForCompetition = useMemo(() => {
    return allGroupIds
      .map((id) => groupsById[id])
      .filter(Boolean)
      .filter((g) => g.competitionId === competitionId);
  }, [allGroupIds, groupsById, competitionId]);

  // Filter by search (name)
  const filteredGroups = useMemo(() => {
    if (!search.trim()) return allGroupsForCompetition;
    const s = search.toLowerCase();
    return allGroupsForCompetition.filter((g) =>
      (g.name || "").toLowerCase().includes(s)
    );
  }, [allGroupsForCompetition, search]);

  const totalGroups = filteredGroups.length;

  // Paginate
  const pagedGroups = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredGroups.slice(start, start + pageSize);
  }, [filteredGroups, currentPage, pageSize]);

  // Reset page when search or list changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, allGroupsForCompetition.length]);

  const toggleSelection = (id) => {
    setSelectedEventGroups((prev) => {
      const updated = new Set(prev);
      updated.has(id) ? updated.delete(id) : updated.add(id);
      return updated;
    });
  };

  const deleteSelected = async () => {
    if (selectedEventGroups.size === 0) return;

    if (window.confirm(t("notifications.confirmDeleteEvents"))) {
      for (const id of selectedEventGroups) {
        await dispatch(deleteEventGroupAsync(id));
      }
    }
    setSelectedEventGroups(new Set());
  };

  if (!competition) {
    return <p>{t("notifications.noCompetition")}</p>;
  }

  return (
    <div>
      <h1 style={{ margin: 0 }}>{t("eventGroups.title")}</h1>

      <div className="event-groups-card">
        <div className="event-groups-toolbar">
          {/* Left side: Add event group + search */}
          <div className="event-groups-toolbar-left">
            <button
              type="button"
              className="btn-add"
              onClick={() => navigate("/event-groups/new")}
            >
              {t("eventGroups.createNew")}
            </button>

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
          </div>

          {/* Right side: Remove selected */}
          {selectedEventGroups.size > 0 && (
            <button className="event-groups-remove-selected" onClick={deleteSelected} disabled={selectedEventGroups.size === 0}>
              <Trash2 /> {t("common.deleteSelected")} ({selectedEventGroups.size})
            </button>
          )}
        </div>

        {/* List of event groups */}
        {totalGroups === 0 ? (
          <p>{t("eventGroups.noGroupsYet")}</p>
        ) : (
          <>
            <div className="event-groups-list-wrapper">
              <ul className="event-groups-list">
                {pagedGroups.map((g)=> (
                  <li
                    key={g.id}
                    className="event-groups-item"
                    onClick={() => 
                      navigate(`/event-groups/${encodeURIComponent(g.id)}`)
                    }
                  >
                    <div className="event-groups-item-main">
                      <span className="event-groups-name">
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={selectedEventGroups.has(g.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleSelection(g.id)}
                        />
                        {g.name}
                      </span>
                      {/* <span className="event-groups-meta">
                        {t("eventGroups.eventsCount", {
                          count: g.eventIds?.length || 0,
                        })}
                      </span> */}
                    </div>
                    <div className="event-groups-item-right">
                      {g.eventIds?.length || 0} {t("eventGroups.events")}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={totalGroups}
              onPageChange={setCurrentPage}
              previousLabel={t("common.previousPage")}
              nextLabel={t("common.nextPage")}
              noEntriesLabel={t("eventGroups.noGroupsYet")}
              rangeLabel={(from, to, total) =>
                t("eventGroups.showingGroups", { from, to, total })
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
