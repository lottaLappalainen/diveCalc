import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useState, useMemo, useEffect } from "react";
import TeamForm from "../components/TeamForm";
import {
  fetchTeamsAsync,
  updateTeamAsync,
  deleteTeamAsync,
} from "../actions/thunk/teamAsyncActions";
import { fetchParticipantsAsync } from "../actions/thunk/participantAsyncActions";
import { fetchJudgesAsync } from "../actions/thunk/judgeAsyncActions";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import PrimaryButton from "../components/ui/PrimaryButton";
import DangerButton from "../components/ui/DangerButton";
import Button from "../components/ui/Button";

export default function SingleTeam() {
  const { id } = useParams();
  const teamId = String(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [showParticipants, setShowParticipants] = useState(false);
  const [showJudges, setShowJudges] = useState(false);
  const participants = useSelector((state) => state.participants.participants);
  const participantList = participants.filter((p) => String(p.team) === teamId || String(p.secondaryTeam) === teamId);
  const judgeList = useSelector((state) => state.judges.judges).filter((j) => String(j.team) === teamId);
  const competition = useSelector((s) => s.competition?.currentCompetition);
  
  useEffect(() => {
    if (competition?.id && (participantList.length === 0 || judgeList.length === 0)) {
      dispatch(fetchParticipantsAsync());
      dispatch(fetchJudgesAsync());
    }
  }, [dispatch, competition?.id]);
  
  const teams = useSelector((s) => s.teams?.teams || []);
  const team = useMemo(
    () => teams.find((t) => String(t.id) === teamId) || null,
    [teams, teamId]
  );

  useEffect(() => {
    if (!team) {
      dispatch(fetchTeamsAsync());
    }
  }, [dispatch, team]);

  const [formData, setFormData] = useState(team || {});
  useEffect(() => {
    if (team) setFormData(team);
  }, [team]);

  if (!team) {
    return <p>{t("notifications.teamNotFound")}</p>;
  }

  const handleModify = async (e) => {
    e.preventDefault();
    await dispatch(updateTeamAsync(team.id, formData));
  };

  const handleDelete = async () => {
    if (!window.confirm(t("notifications.confirmDeleteTeam"))) return;
    await dispatch(deleteTeamAsync(team.id));
    navigate("/teams");
  };

  return (
    <div>
      <h1>{team.name}</h1>

      <form onSubmit={handleModify}>
        <TeamForm initialData={formData} onChange={setFormData} />
        <div className="flex gap-8 mb-4 mt-4">
          <PrimaryButton type="submit">{t("teams.modifyTeam")}</PrimaryButton>{" "}
          <DangerButton type="button" onClick={handleDelete}>
            {t("teams.deleteTeam")}
          </DangerButton>
        </div>
      </form>

      <div className="mt-4">
        <h2>{t("participants.title")}</h2>
        <div style={{ marginBottom: 12 }}>
          {!showParticipants ? (
            <PrimaryButton
              type="button"
              onClick={() => setShowParticipants(true)}
              style={{ marginRight: 8 }}
            >
              {t("participants.manageParticipants")}
            </PrimaryButton>
          ): (
            <div>
              <h1>{t("participants.title")}</h1>
              <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}>
                {/* Participant list of this team */}
                <ul>
                  {participantList.map((p) => (
                    <li key={p.id}>
                      <Link to={`/participants/${p.id}`}>
                        {p.firstName} {p.lastName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ marginTop: 12 }}>
                <DangerButton type="button" onClick={() => setShowParticipants(false)}>
                  {t("common.close")}
                </DangerButton>
              </div>
            </div>
          )}

          {!showJudges ? (
            <Button
              type="button"
              onClick={() => setShowJudges(true)}
              style={{ marginRight: 8 }}
              >
              {t("judges.manageJudges")}
            </Button>
          ) : (
            <div>
              <h1>{t("judges.title")}</h1>
              <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}>
                {/* Judge list of this team */}
                <ul>
                  {judgeList.map((j) => (
                    <li key={j.id}>
                      <Link to={`/judges/${j.id}`}>
                        {j.firstName} {j.lastName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ marginTop: 12 }}>
                <DangerButton type="button" onClick={() => setShowJudges(false)}>
                  {t("common.close")}
                </DangerButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
