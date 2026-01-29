import { useMemo, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { setNotification } from "../actions/notificationActions";
import {
  loadEventDiversAsync,
  addDiverToEventAsync,
  removeDiverFromEventAsync,
  randomizeEventDiversAsync,
} from "../actions/thunk/eventDiversAsyncActions";
import { useTranslation } from "react-i18next";
import { fetchParticipantsAsync } from "../actions/thunk/participantAsyncActions";
import { checkAge } from "../utils/checkAge";

export default function EventDivers({ event: propEvent }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const event = propEvent;
  const participants = Array.isArray(event?.divers) ? event.divers.slice() : [];
  const allParticipants = useSelector((s) => s.participants.participants || []);
  const competition = useSelector((s) => s.competition?.currentCompetition);

  const [localOrder, setLocalOrder] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (competition?.id) dispatch(fetchParticipantsAsync());
  }, [dispatch, competition?.id]);

  useEffect(() => {
    if (event?.id) dispatch(loadEventDiversAsync(event.id));
  }, [dispatch, event?.id]);

  const participantsSorted = useMemo(() => {
    let base = participants.slice();
    if (localOrder) {
      const orderMap = Object.fromEntries(
        localOrder.map((p, idx) => [p.id, idx + 1])
      );
      base = base
        .map((p) => ({ ...p, order: orderMap[p.id] }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    } else if (participants.some((p) => p.order)) {
      base = base.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    } else {
      base = base.sort((a, b) =>
        (a.lastName || "")
          .toLowerCase()
          .localeCompare((b.lastName || "").toLowerCase())
      );
    }
    if (search.trim()) {
      const lowerSearch = search.toLowerCase();
      base = base.filter(
        (p) =>
          (p.firstName || "").toLowerCase().includes(lowerSearch) ||
          (p.lastName || "").toLowerCase().includes(lowerSearch)
      );
    }
    return base;
  }, [participants, localOrder, search]);

  const availableParticipants = useMemo(() => {
    return allParticipants
      .filter((p) => !participants.some((evP) => evP.id === p.id))
      .sort((a, b) =>
        (a.lastName || "")
          .toLowerCase()
          .localeCompare((b.lastName || "").toLowerCase())
      );
  }, [allParticipants, participants]);

  const [selectedParticipantId, setSelectedParticipantId] = useState(
    availableParticipants.length > 0 ? String(availableParticipants[0]?.id) : ""
  );

  useEffect(() => {
    if (
      !availableParticipants.some(
        (p) => String(p.id) === String(selectedParticipantId)
      )
    ) {
      setSelectedParticipantId(
        availableParticipants[0]?.id ? String(availableParticipants[0].id) : ""
      );
    }
  }, [availableParticipants, selectedParticipantId]);

  const handleAddDiver = async () => {
    if (!selectedParticipantId) {
      dispatch(
        setNotification({
          message: t("divers.noSelection"),
          stateType: "error",
        })
      );
      return;
    }
    const participant = allParticipants.find(
      (p) => String(p.id) === String(selectedParticipantId)
    );
    if (!participant) {
      dispatch(
        setNotification({ message: t("divers.notFound"), stateType: "error" })
      );
      return;
    }
    if (participants.some((d) => String(d.id) === String(participant.id))) {
      dispatch(
        setNotification({
          message: t("divers.alreadyAdded"),
          stateType: "error",
        })
      );
      return;
    }
    if (!checkAge(participant, event)) {
      dispatch(
        setNotification({
          message: t("notifications.invalidAge"),
          stateType: "error",
        })
      );
      return;
    }
    await dispatch(addDiverToEventAsync(event.id, participant.id));
  };

  const handleDeleteDiver = async (participantId, participantName) => {
    if (!window.confirm(t("divers.confirmDelete", { name: participantName })))
      return;
    await dispatch(removeDiverFromEventAsync(event.id, participantId));
  };

  const handleRandomizeOrder = () => {
    const shuffled = participants
      .slice()
      .sort(() => Math.random() - 0.5)
      .map((p, idx) => ({ ...p, order: idx + 1 }));
    setLocalOrder(shuffled);
    dispatch(
      setNotification({ message: t("divers.randomized"), stateType: "success" })
    );
  };

  const handleSetDivingOrder = async () => {
    let finalOrder = localOrder;
    if (!finalOrder) {
      finalOrder = participants
        .slice()
        .sort((a, b) =>
          (a.lastName || "")
            .toLowerCase()
            .localeCompare((b.lastName || "").toLowerCase())
        )
        .map((p, idx) => ({ ...p, order: idx + 1 }));
      setLocalOrder(finalOrder);
    }
    await dispatch(randomizeEventDiversAsync(event.id));
    dispatch(
      setNotification({ message: t("divers.orderSet"), stateType: "success" })
    );
  };

  const isRandomized = localOrder || participants.some((p) => p.order);

  return (
    <>
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "24px",
          alignItems: "center",
        }}
      >
        <select
          className="form-select"
          style={{ width: "300px", height: "40px" }}
          value={selectedParticipantId}
          onChange={(e) => setSelectedParticipantId(e.target.value)}
        >
          {availableParticipants.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {p.lastName} {p.firstName}
            </option>
          ))}
        </select>

        <button type="button" className="btn-add" onClick={handleAddDiver}>
          {t("divers.addDiver")}
        </button>

        <div
          className="search-input-container"
          style={{ position: "relative", flex: 1 }}
        >
          <input
            type="text"
            placeholder={t("common.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{
              width: "100%",
              paddingRight: "2.5rem",
              borderRadius: "20px",
            }}
          />
          <span
            className="search-icon"
            style={{
              position: "absolute",
              right: "10px",
              color: "#0195FF",
              pointerEvents: "none",
              fontSize: "1rem",
            }}
          >
            🔍
          </span>
        </div>
      </div>

      <div style={{ display: "flex", fontWeight: 600, marginBottom: "12px" }}>
        <div className="form-section-heading" style={{ width: "60px" }}>
          {t("divers.order")}
        </div>
        <div
          className="form-section-heading"
          style={{ flex: 1, paddingLeft: "16px" }}
        >
          {t("divers.name")}
        </div>
        <div style={{ width: "60px" }}></div>
      </div>

      {participantsSorted.length === 0 ? (
        <p>{t("divers.noDivers")}</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {participantsSorted.map((p, idx) => (
            <li
              key={p.id}
              className="list-item"
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <div style={{ width: "60px" }}>
                {isRandomized ? p.order || idx + 1 : ""}
              </div>

              <div style={{ flex: 1 }}>
                <Link to={`/diver/${p.id}?eventId=${event.id}`}>
                  {p.lastName} {p.firstName}
                </Link>
              </div>

              <button
                type="button"
                className="btn-remove"
                // style={{ width: "60px", marginRight: "30px" }}
                onClick={() =>
                  handleDeleteDiver(p.id, `${p.lastName} ${p.firstName}`)
                }
              >
                {t("divers.delete")}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
          marginTop: "16px",
        }}
      >
        <button
          type="button"
          className="btn-primary"
          onClick={handleRandomizeOrder}
        >
          {t("divers.randomizeOrder")}
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={handleSetDivingOrder}
        >
          {t("divers.setOrder")}
        </button>
      </div>
    </>
  );
}
