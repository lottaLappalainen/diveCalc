import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch, shallowEqual } from "react-redux";
import { useState, useMemo, useEffect } from "react";
import JudgeForm from "../components/JudgeForm";
import {
  updateJudgeAsync,
  deleteJudgeAsync,
  fetchJudgesAsync,
  fetchJudgeEventsAsync
} from "../actions/thunk/judgeAsyncActions";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../components/ui/PrimaryButton";
import DangerButton from "../components/ui/DangerButton";

export default function SingleJudge() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const judges = useSelector((s) => s.judges?.judges ?? []);
  useEffect(() => {
    if (!judges || judges.length === 0) dispatch(fetchJudgesAsync());
  }, [dispatch]);

  const judge = useSelector(
    (state) =>
      (state.judges.judges || []).find((j) => String(j.id) === String(id)),
    shallowEqual
  );

  useEffect(() => {
    if (judge) {
      dispatch(fetchJudgeEventsAsync(judge.id));
    } else {
      navigate("/judges");
    }
  }, [dispatch, judge]);

  const eventsById = useSelector((state) => state.events?.byId || {});
  const events = useMemo(() => Object.values(eventsById), [eventsById]);

  const [formData, setFormData] = useState(judge || {});

  const judgeEvents = useMemo(
    () =>
      events.filter((ev) =>
        (ev.judges || []).some(
          (j) => String(j.judgeId) === String(judge?.id)
        )
      ),
    [events, judge]
  );

  if (!judge) {
    return <p>{t("notifications.judgeNotFound")}</p>;
  }

  const handleModify = async (e) => {
    e.preventDefault();
    await dispatch(updateJudgeAsync(judge.id, formData));
  };

  const handleDelete = async () => {
    if (window.confirm(t("notifications.confirmDeleteJudge"))) {
      await dispatch(deleteJudgeAsync(judge.id));
      navigate("/judges");
    }
  };

  return (
    <div className="max-w-3xl">
      <h1>
        {judge.firstName} {judge.lastName}
      </h1>

      <form onSubmit={handleModify}>
        <JudgeForm initialData={formData} onChange={setFormData} />
        <div className="flex gap-8 mt-6">
          <PrimaryButton type="submit">{t("common.modifyJudge")}</PrimaryButton>{" "}
          <DangerButton type="button" onClick={handleDelete}>
            {t("common.deleteJudge")}
          </DangerButton>
        </div>
      </form>

      <hr className="border-0 h-[1px] bg-gray-300 rounded-full mb-6 mt-4" />
      
      <h2>{t("judges.judgeEventsTitle")}</h2>
      {judgeEvents.length > 0 ? (
        <ul>
          {judgeEvents.map((ev) => (
            <li
              key={ev.id}
              style={{ cursor: "pointer", color: "blue" }}
              onClick={() => navigate(`/events/${ev.id}`)}
            >
              {ev.eventName ||
                ev.name ||
                `${t("common.event")} ${ev.id}`}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("notifications.noEventsYet")}</p>
      )}
    </div>
  );
}
