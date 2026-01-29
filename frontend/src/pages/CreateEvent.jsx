import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setNotification } from "../actions/notificationActions";
import EventForm from "../components/EventForm";
import { useTranslation } from "react-i18next";
import { createEventAsync } from "../actions/thunk/eventAsyncActions";
import "../styles/components.css";

export default function CreateEvent() {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const competition = useSelector((s) => s.competition?.currentCompetition);
  const [formData, setFormData] = useState({});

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

    const eventData = {
      ...formData,
      judges: [],
      divers: [],
      createdAt: new Date().toISOString(),
      startTime: formData.startTime
        ? new Date(formData.startTime).toISOString()
        : null,
      endTime: formData.endTime
        ? new Date(formData.endTime).toISOString()
        : null,
    };

    await dispatch(createEventAsync(eventData, competition.id));

    dispatch(
      setNotification({
        message: t("notifications.eventAdded"),
        stateType: "success",
      })
    );

    setFormData({});
  };

  return (
    <form onSubmit={handleSubmit} className="container">
      <h1 className="form-heading">{t("navbar.createEvent")}</h1>
      <EventForm initialData={formData} onChange={setFormData} />
      <div
        style={{
          marginTop: "2rem",
          display: "flex",
          justifyContent: "flex-end",
          gap: "1rem",
        }}
      >
        <button
          type="button"
          className="btn-cancel"
          style={{ width: "180px" }}
          onClick={() => setFormData({})}
        >
          {t("common.cancel")}
        </button>
        <button type="submit" className="btn-submit" style={{ width: "180px" }}>
          {t("common.submit")}
        </button>
      </div>
    </form>
  );
}
