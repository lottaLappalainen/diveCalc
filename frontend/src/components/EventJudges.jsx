import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";
import {
  fetchJudgesAsync,
  setEventJudgesBulkAsync,
} from "../actions/thunk/judgeAsyncActions";

export default function EventJudges({ event }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const allJudges = useSelector((state) => state.judges.judges);
  const competition = useSelector(
    (state) => state.competition.currentCompetition
  );
  const [assignedJudges, setAssignedJudges] = useState({});

  if (!event) return <p>{t("notifications.noEventData")}</p>;

  useEffect(() => {
    if (competition?.id && allJudges.length === 0) dispatch(fetchJudgesAsync());
  }, [dispatch, competition?.id]);

  const minJudges = event.rulesetData?.min_judges ?? 1;
  const maxJudges = event.rulesetData?.max_judges ?? 7;

  const numberedJudges = Array.from(
    { length: maxJudges },
    (_, i) => `Tuomari ${i + 1}`
  );
  const allRoles = ["Sihteeri", ...numberedJudges, "Varalla"];

  useEffect(() => {
    if (event?.judges?.length > 0) {
      const map = {};
      event.judges.forEach((j) => {
        if (j.role) map[j.role] = j.judgeId;
      });
      setAssignedJudges(map);
    }
  }, [event]);

  const handleJudgeChange = (role, judgeId) => {
    setAssignedJudges((prev) => ({ ...prev, [role]: judgeId }));
  };

  const handleSetJudges = async () => {
    const updatedJudges = allRoles
      .map((role) => {
        const id = assignedJudges[role];
        if (!id) return null;
        const judge = allJudges.find((j) => Number(j.id) === Number(id));
        if (!judge) return null;
        return {
          id: judge.id,
          firstName: judge.firstName,
          lastName: judge.lastName,
          role,
        };
      })
      .filter(Boolean);

    const tuomariCount = updatedJudges.filter((j) =>
      j.role.startsWith("Tuomari ")
    ).length;

    if (tuomariCount < minJudges) {
      dispatch(
        setNotification({
          message: t("notifications.tooFewJudgesInPanel", {
            tuomariCount,
            minJudges,
          }),
          stateType: "error",
        })
      );
      return;
    }

    if (tuomariCount > maxJudges) {
      dispatch(
        setNotification({
          message: t("notifications.tooManyJudgesInPanel", {
            tuomariCount,
            maxJudges,
          }),
          stateType: "error",
        })
      );
      return;
    }

    const ids = updatedJudges
      .filter((j) => j.role !== "Sihteeri")
      .map((j) => j.id);
    const seen = new Set();
    const duplicateId = ids.find((id) => {
      if (seen.has(id)) return true;
      seen.add(id);
      return false;
    });

    if (duplicateId) {
      const dupJudge = allJudges.find((j) => j.id === duplicateId);
      const name = dupJudge
        ? `${dupJudge.firstName} ${dupJudge.lastName}`
        : duplicateId;

      dispatch(
        setNotification({
          message: t("notifications.duplicateJudgeAssignment", { name }),
          stateType: "error",
        })
      );
      return;
    }

    const panelPayload = updatedJudges.map((j) => ({
      judgeId: j.id,
      seatNumber: j.role.startsWith("Tuomari ")
        ? Number(j.role.split(" ")[1])
        : null,
      role: j.role,
      isHeadJudge: false,
    }));

    await dispatch(
      setEventJudgesBulkAsync(event.id, competition.id, panelPayload)
    );
  };

  return allJudges.length === 0 ? (
    <p>{t("judges.noJudges")}</p>
  ) : (
    <form className="form-group" style={{ marginTop: 16 }}>
      <div>
        <div className="form-section-heading">{t("judges.title")}</div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
        {allRoles.map((role) => (
          <div key={role} className="form-group" style={{ flex: "1 1 45%" }}>
            <label className="form-label">{role}:</label>
            <select
              className="form-select"
              value={assignedJudges[role] || ""}
              onChange={(e) => handleJudgeChange(role, e.target.value)}
            >
              <option value="">{`-- ${t("judges.selectJudge")} --`}</option>
              {allJudges.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.firstName} {j.lastName}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="form-group" style={{ marginTop: 16 }}>
        <button type="button" className="btn-primary" onClick={handleSetJudges}>
          {t("judges.setJudges")}
        </button>
      </div>
    </form>
  );
}
