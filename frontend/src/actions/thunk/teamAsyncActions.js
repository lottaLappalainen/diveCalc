import { setLoading, setNotification } from "../notificationActions";
import { addTeam, updateTeam as updateTeamAction, deleteTeam as deleteTeamAction, setTeams } from "../teamActions";
import { listTeams, createTeam, updateTeam, deleteTeam } from "../../services/teamService";
import i18n from "../../i18n";

// Fetch all teams
export const fetchTeamsAsync = () => async(dispatch, getState) => {
    dispatch(setLoading(true, "Loading teams..."));
    try {
        const competitionId = getState().competition?.currentCompetition?.id ?? null;
        const teams = await listTeams(competitionId);
        dispatch(setTeams(teams));
        dispatch(setNotification({ message: i18n.t("notifications.teamsLoaded"), stateType: "success", requestStatus: "success" }));
    } catch (err) {
        dispatch(setNotification({ message: err?.message || i18n.t("notifications.failedLoadTeams"), stateType: "error", requestStatus: "error" }));
    } finally {
        dispatch(setLoading(false));
    }
};

// Create team
export const createTeamAsync = (teamData) => async(dispatch, getState) => {
    dispatch(setLoading(true, "Creating team..."));
    try {
        const competitionId = getState().competition?.currentCompetition?.id;
        if (!competitionId) {
            throw new Error("No competition selected");
        }

        const { team } = await createTeam({ ...teamData, competitionId });
        dispatch(addTeam({ ...team, id: team.id }));
        dispatch(setNotification({ message: i18n.t("notifications.teamCreated"), stateType: "success", requestStatus: "success" }));
        return team;
    } catch (err) {
        dispatch(setNotification({ message: err?.message || i18n.t("notifications.failedCreateTeam"), stateType: "error", requestStatus: "error" }));
        throw err;
    } finally {
        dispatch(setLoading(false));
    }
};

// Update team
export const updateTeamAsync = (teamId, patch) => async(dispatch) => {
    dispatch(setLoading(true, "Updating team..."));
    try {
        const { team } = await updateTeam(teamId, patch);
        dispatch(updateTeamAction(teamId, team));
        dispatch(setNotification({ message: i18n.t("notifications.teamUpdated"), stateType: "success", requestStatus: "success" }));
        return team;
    } catch (err) {
        dispatch(setNotification({ message: err?.message || i18n.t("notifications.failedUpdateTeam"), stateType: "error", requestStatus: "error" }));
        throw err;
    } finally {
        dispatch(setLoading(false));
    }
};

// Delete team
export const deleteTeamAsync = (teamId) => async(dispatch) => {
    dispatch(setLoading(true, "Deleting team..."));
    try {
        await deleteTeam(teamId);
        dispatch(deleteTeamAction(teamId));
        dispatch(setNotification({ message: i18n.t("notifications.teamDeleted"), stateType: "success", requestStatus: "success" }));
    } catch (err) {
        dispatch(setNotification({ message: err?.message || i18n.t("notifications.failedDeleteTeam"), stateType: "error", requestStatus: "error" }));
        throw err;
    } finally {
        dispatch(setLoading(false));
    }
};