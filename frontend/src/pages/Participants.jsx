import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import ParticipantForm from "../components/ParticipantForm";
import { createParticipantAsync, fetchParticipantsAsync, importParticipantsAsync } from "../actions/thunk/participantAsyncActions";
import { useTranslation } from "react-i18next";
import PrimaryButton from "../components/ui/PrimaryButton";
import Button from "../components/ui/Button";
import DangerButton from "../components/ui/DangerButton";
import Modal from "../components/Modal";

export default function Participants() {
  const dispatch = useDispatch();
  const participants = useSelector((state) => state.participants.participants);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({});
  const { t } = useTranslation();
  const competition = useSelector((s) => s.competition?.currentCompetition);

  useEffect(() => {
    if (competition && participants.length === 0) {
      dispatch(fetchParticipantsAsync());
    }
  }, [dispatch, competition]);

  const handleAdd = (e) => {
    e.preventDefault();
    dispatch(createParticipantAsync(formData));
    setFormData({});
    setShowForm(false);
  };

  const handleImport = () => {
    //TODO: implement logic to import participants from a file
    // Minimal JSON import for step 2 ( [{firstName,lastName,...}, ...] )
    // const input = document.createElement("input");
    // input.type = "file";
    // input.accept = ".json,application/json";
    // input.onchange = async () => {
    //   const file = input.files?.[0];
    //   if (!file) return;
    //   try {
    //     const text = await file.text();
    //     const data = JSON.parse(text);
    //     if (!Array.isArray(data)) {
    //       dispatch(setNotification({ message: t("participants.invalidFile"), stateType: "error" }));
    //       return;
    //     }
    //     await dispatch(importParticipantsAsync(data));
    //   } catch (e) {
    //     dispatch(setNotification({ message: t("participants.invalidFile"), stateType: "error" }));
    //   }
    // };
    // input.click();
  };
  
  /* lets see if this is needed
  const handleDownload = () => {
    const dataStr = JSON.stringify(participants, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "participants.json";
    link.click();
    URL.revokeObjectURL(url);
  };*/

  return (
    <div className="max-w-3xl">
      <h1>{t("navbar.participants")}</h1>

      <div className="flex gap-8 mb-4">
        {showForm ? (
          <DangerButton onClick={() => setShowForm(false)}>
            {t("common.cancel")}
          </DangerButton>
        ) : (
          <PrimaryButton onClick={() => setShowForm(true)}>
            {t("participants.add")}
          </PrimaryButton>
        )}

        {/* Lets see if this will be needed
        <button onClick={handleDownload}>
          {t("participants.download")}
        </button>
        */}
        <Button onClick={handleImport}>
          {t("participants.import")}
        </Button>
      </div>
      
      <hr className="border-0 h-[1px] bg-gray-300 rounded-full mb-6" />

      {showForm && (
        <form onSubmit={handleAdd}>
          <ParticipantForm initialData={formData} onChange={setFormData} />
          <div style={{ marginTop: "1rem" }}>
            <PrimaryButton type="submit">{t("participants.save")}</PrimaryButton>
          </div>
        </form>
      )}

      <ul>
        {participants.map((p) => (
          <li key={p.id}>
            <Link to={`/participants/${p.id}`}>
              {p.firstName} {p.lastName}{" "}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
