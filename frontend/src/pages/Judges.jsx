import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import JudgeForm from "../components/JudgeForm";
import { setNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";
import {fetchJudgesAsync, createJudgeAsync} from "../actions/thunk/judgeAsyncActions";
import PrimaryButton from "../components/ui/PrimaryButton";
import DangerButton from "../components/ui/DangerButton";


export default function Judges() {
  const dispatch = useDispatch();
  const judges = useSelector((state) => state.judges.judges);
  const [showForm, setShowForm] = useState(false);
  const [newJudgeData, setNewJudgeData] = useState({});
  const { t } = useTranslation();
  const competition = useSelector((s) => s.competition?.currentCompetition);
  const competitionId = competition?.id;

  useEffect(() => {
    if (competition && judges.length === 0) {
      dispatch(fetchJudgesAsync());
    }
  }, [dispatch, competition]);

  const handleAddJudge = async(e) => {
    e.preventDefault();
    if (!newJudgeData.firstName || !newJudgeData.lastName) {
      dispatch(
        setNotification({
          message: t("notifications.missingJudgeName"),
          stateType: "error",
        })
      );
      return;
    }

    if (!competitionId) {
      dispatch(setNotification({
        message: t("notifications.noCompetition"),
        stateType: "error",
      }));
      return;
    }

    const payload = {
      ...newJudgeData,
      team: newJudgeData.team === "" || newJudgeData.team === null
        ? null
        : newJudgeData.team,
      competitionId: competitionId,
    };
    await dispatch(createJudgeAsync(payload));
    dispatch(
      setNotification({
        message: t("notifications.judgeAdded"),
        stateType: "success",
      })
    );
    setNewJudgeData({});
    setShowForm(false);
  };

  return (
    <div className="max-w-4xl px-6">
      <h1 className="text-3xl font-semibold text-gray-800 mb-4">{t("judges.title")}</h1>

      <div className="px-8 py-4 bg-blue-50 rounded-xl shadow-lg mb-4">
      {judges.length === 0 ? (
        <p className="text-gray-500">{t("judges.noJudges")}</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {judges.map((j) => (
            <li key={j.id}>
              <Link
              className="text-blue-600 hover:text-blue-800 font-medium"
               to={`/judges/${j.id}`}>
                {j.firstName} {j.lastName}
              </Link>
            </li>
          ))}
        </ul>
      )}
      </div>

      <hr className="border-0 h-[1px] bg-gray-300 rounded-full mb-6" />

      {!showForm ? (
        <PrimaryButton onClick={() => setShowForm(true)}>
          {t("judges.addNewJudge")}
        </PrimaryButton>
      ) : (
        <form onSubmit={handleAddJudge}>
          <JudgeForm initialData={newJudgeData} onChange={setNewJudgeData} />
          <div className="flex gap-6 mt-8">
            <PrimaryButton type="submit">
              {t("common.save")}
            </PrimaryButton>{" "}
            <DangerButton type="button" onClick={() => setShowForm(false)}>
              {t("common.cancel")}
            </DangerButton>
          </div>
        </form>
      )}
    </div>
  );
}
