import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  fetchCompetitionResults,
  fetchTeamStandings,
  fetchEventStatistics,
} from "../actions/resultActions";

export default function Results() {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const [selectedEventId, setSelectedEventId] = useState("");

  // Get data from Redux store
  const competition = useSelector((state) => state.competition?.competition);
  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = Object.values(eventsById);

  const competitionResults = useSelector(
    (state) => state.results?.competitionResults?.[competition?.comp_id] || []
  );
  const teamStandings = useSelector(
    (state) => state.results?.teamStandings?.[competition?.comp_id] || []
  );
  const eventStatistics = useSelector(
    (state) => state.results?.eventStatistics?.[selectedEventId] || null
  );
  const loading = useSelector((state) => state.results?.loading || false);
  const error = useSelector((state) => state.results?.error);

  useEffect(() => {
    if (competition?.comp_id) {
      dispatch(fetchCompetitionResults(competition.comp_id));
      dispatch(fetchTeamStandings(competition.comp_id));
    }
  }, [dispatch, competition?.comp_id]);

  useEffect(() => {
    if (selectedEventId) {
      dispatch(fetchEventStatistics(selectedEventId));
    }
  }, [dispatch, selectedEventId]);

  const handleEventChange = (e) => {
    const eventId = e.target.value;
    setSelectedEventId(eventId);
  };

  const groupResultsByEvent = (results) => {
    const grouped = {};
    results.forEach((result) => {
      const eventKey = `${result.event_name} (${
        result.event_category || "General"
      })`;
      if (!grouped[eventKey]) {
        grouped[eventKey] = [];
      }
      grouped[eventKey].push(result);
    });

    // Sort results within each event by placement
    Object.keys(grouped).forEach((eventKey) => {
      grouped[eventKey].sort((a, b) => a.res_placement - b.res_placement);
    });

    return grouped;
  };

  const renderCompetitionResults = () => {
    if (!competitionResults.length) {
      return (
        <p>
          {t(
            "results.noCompetitionResults",
            "No competition results available."
          )}
        </p>
      );
    }

    const groupedResults = groupResultsByEvent(competitionResults);

    return (
      <div>
        <h3>{t("results.competitionResults", "Competition Results")}</h3>
        {Object.entries(groupedResults).map(([eventName, eventResults]) => (
          <div key={eventName}>
            <h4>{eventName}</h4>
            <table>
              <thead>
                <tr>
                  <th>{t("results.place", "Place")}</th>
                  <th>{t("results.name", "Name")}</th>
                  <th>{t("results.team", "Team")}</th>
                  <th>{t("results.score", "Score")}</th>
                </tr>
              </thead>
              <tbody>
                {eventResults.map((result) => (
                  <tr key={`${result.res_event_id}-${result.res_diver_id}`}>
                    <td>{result.res_placement}</td>
                    <td>
                      {result.part_first_name} {result.part_last_name}
                    </td>
                    <td>
                      {result.team_name ||
                        t("results.individual", "Individual")}
                    </td>
                    <td>
                      {typeof result.res_scores === "number"
                        ? result.res_scores.toFixed(2)
                        : result.res_scores}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    );
  };

  const renderTeamStandings = () => {
    if (!teamStandings.length) {
      return (
        <p>{t("results.noTeamStandings", "No team standings available.")}</p>
      );
    }

    return (
      <div>
        <h3>{t("results.teamStandings", "Team Standings")}</h3>
        <table>
          <thead>
            <tr>
              <th>{t("results.rank", "Rank")}</th>
              <th>{t("results.teamName", "Team Name")}</th>
              <th>{t("results.participants", "Participants")}</th>
              <th>🥇</th>
              <th>🥈</th>
              <th>🥉</th>
              <th>{t("results.avgPlacement", "Avg. Place")}</th>
            </tr>
          </thead>
          <tbody>
            {teamStandings.map((team, index) => (
              <tr key={team.team_id}>
                <td>{index + 1}</td>
                <td>{team.team_name}</td>
                <td>{team.total_participants}</td>
                <td>{team.first_places}</td>
                <td>{team.second_places}</td>
                <td>{team.third_places}</td>
                <td>{parseFloat(team.avg_placement).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderEventStatistics = () => {
    if (!selectedEventId) {
      return (
        <div>
          <label htmlFor="stats-event-select">
            {t("results.selectEventStats", "Select Event for Statistics:")}
          </label>
          <select
            id="stats-event-select"
            value={selectedEventId}
            onChange={handleEventChange}
          >
            <option value="">
              {t("results.selectPlaceholder", "-- Select an event --")}
            </option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.eventName || `Event ${event.eventNumber || event.id}`}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (!eventStatistics) {
      return (
        <p>
          {t("results.noEventStats", "No statistics available for this event.")}
        </p>
      );
    }

    return (
      <div>
        <h3>{t("results.eventStatistics", "Event Statistics")}</h3>
        <div>
          <div>
            <h4>{t("results.totalParticipants", "Total Participants")}</h4>
            <div>{eventStatistics.total_participants || 0}</div>
          </div>

          <div>
            <h4>{t("results.averageScore", "Average Score")}</h4>
            <div>
              {eventStatistics.avg_score
                ? parseFloat(eventStatistics.avg_score).toFixed(2)
                : "N/A"}
            </div>
          </div>

          <div>
            <h4>{t("results.highestScore", "Highest Score")}</h4>
            <div>
              {eventStatistics.highest_score
                ? parseFloat(eventStatistics.highest_score).toFixed(2)
                : "N/A"}
            </div>
          </div>

          <div>
            <h4>{t("results.lowestScore", "Lowest Score")}</h4>
            <div>
              {eventStatistics.lowest_score
                ? parseFloat(eventStatistics.lowest_score).toFixed(2)
                : "N/A"}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <form>
      <div>
        <h2>{t("results.title", "Competition Results & Statistics")}</h2>
        {competition && (
          <div>
            <h3>{competition.comp_name}</h3>
            <p>
              {competition.comp_place} | {competition.comp_start_date}
            </p>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && <p>{t("results.loading", "Loading results...")}</p>}

      {/* Error State */}
      {error && (
        <div>
          <strong>{t("results.error", "Error:")} </strong>
          {error}
        </div>
      )}

      {/* Competition Results Section */}
      <section>{renderCompetitionResults()}</section>

      {/* Team Standings Section */}
      <section>{renderTeamStandings()}</section>

      {/* Event Statistics Section */}
      <section>{renderEventStatistics()}</section>
    </form>
  );
}
