import { useDispatch, useSelector } from "react-redux";
import { setNotification } from "../actions/notificationActions";
import { validateEvent } from "../utils/validateEvent";
import { useTranslation } from "react-i18next";

export default function CheckEvent({ event, onResult, className }) {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const runCheck = () => {
    if (!event) return;

    const errors = validateEvent(event, t);
    console.log("example validate event", event)

    if (errors.length === 0) {
      dispatch(
        setNotification({
          message: t("checkEvent.success"),
          stateType: "success",
        })
      );
      onResult("ok");
    } else {
      dispatch(
        setNotification({
          message: `${t("checkEvent.failed")}:\n${errors.join("\n")}`,
          stateType: "error",
        })
      );
      onResult("fail");
    }
  };

  return (
    <button
      type="button"
      onClick={runCheck}
      className={className || "btn-check"}
      style={{ marginLeft: "12px" }}
    >
      {t("checkEvent.checkButton")}
    </button>
  );
}
