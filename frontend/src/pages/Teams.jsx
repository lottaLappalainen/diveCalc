import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TeamForm from "../components/TeamForm";
import { setNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";
import {
  fetchTeamsAsync,
  createTeamAsync,
} from "../actions/thunk/teamAsyncActions";
import PrimaryButton from "../components/ui/PrimaryButton";
import DangerButton from "../components/ui/DangerButton";

export default function Teams() {
  const dispatch = useDispatch();
  const teams = useSelector((state) => state.teams.teams);
  const [showForm, setShowForm] = useState(false);
  const [newTeamData, setNewTeamData] = useState({});
  const { t } = useTranslation();
  const competition = useSelector((s) => s.competition?.currentCompetition);

  useEffect(() => {
    if (competition) {
      if (!teams || teams.length === 0) {
        dispatch(fetchTeamsAsync());
      }
    }
  }, [dispatch, competition, teams]);

  const handleAddTeam = async (e) => {
    e.preventDefault();

    if (!newTeamData.teamName) {
      dispatch(
        setNotification({
          message: t("notifications.missingTeamName"),
          stateType: "error",
        })
      );
      return;
    }

    await dispatch(createTeamAsync(newTeamData));
    setNewTeamData({});
    setShowForm(false);
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold text-gray-800 mb-4">
        {t("teams.title")}
      </h1>

      {/* EXISTING TEAMS LIST */}
      <div className="px-8 py-4 bg-blue-50 rounded-xl shadow-lg mb-4">
        {teams.length === 0 ? (
          <p className="text-gray-500">{t("teams.noTeams")}</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {teams.map((team) => (
              <li key={team.id}>
                <Link
                  className="text-blue-600 hover:text-blue-800 font-medium"
                  to={`/teams/${team.id}`}
                >
                  {team.teamName}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <hr className="border-0 h-[1px] bg-gray-300 rounded-full my-4" />

      {!showForm ? (
        <PrimaryButton onClick={() => setShowForm(true)}>
          {t("teams.addNewTeam")}
        </PrimaryButton>
      ) : (
        <form onSubmit={handleAddTeam}>
          <TeamForm initialData={newTeamData} onChange={setNewTeamData} />
          <div className="flex gap-8 mt-6">
            <PrimaryButton type="submit">{t("common.save")}</PrimaryButton>{" "}
            <DangerButton type="button" onClick={() => setShowForm(false)}>
              {t("common.cancel")}
            </DangerButton>
          </div>
        </form>
      )}
    </div>
  );
}
