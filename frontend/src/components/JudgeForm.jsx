import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { createTeamAsync } from "../actions/thunk/teamAsyncActions"; 
import TeamSelect from "./TeamSelect";
import Modal from "./Modal";
import TeamForm from "./TeamForm";
import PrimaryButton from "./ui/PrimaryButton";
import DangerButton from "./ui/DangerButton";

export default function JudgeForm({ initialData = {}, onChange }) {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    firstName: initialData.firstName || "",
    lastName: initialData.lastName || "",
    team: initialData.team || null,
  });

  const [showTeamModal, setShowTeamModal] = useState(false);
  const [newTeamData, setNewTeamData] = useState({});

  useEffect(() => {
    onChange && onChange(formData);
  }, [formData]);

  const update = useCallback(
    (updated) => {
      setFormData(updated);
      onChange?.(updated);
    },
    [onChange]
  );

  return (
    <div className="px-12 py-6 bg-white rounded-xl shadow-md">
      {/* First Name */}
      <div className="mb-4">
        <label className="text-gray-800 font-medium mb-1 block">
          {t("common.firstName")}
        </label>
        <input
          type="text"
          value={formData.firstName}
          onChange={(e) => update({ ...formData, firstName: e.target.value })}
          className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                     focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
        />
      </div>

      {/* Last Name */}
      <div className="mb-4">
        <label className="text-gray-800 font-medium mb-1 block">
          {t("common.lastName")}
        </label>
        <input
          type="text"
          value={formData.lastName}
          onChange={(e) => update({ ...formData, lastName: e.target.value })}
          className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                     focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
        />
      </div>

      {/* Team select + Create new */}
      <TeamSelect
        label={t("common.team")}
        name="team"
        value={formData.team}
        onChange={(teamId) => update({ ...formData, team: teamId })}
        allowCreate={() => setShowTeamModal(true)}
        helperText={t("teams.helperText")}
      />

      {/* TEAM CREATION MODAL */}
      {showTeamModal && (
        <Modal
          open={showTeamModal}
          title={t("teams.addNewTeam")}
          onClose={() => setShowTeamModal(false)}
        >
          <div>
            <TeamForm initialData={newTeamData} onChange={setNewTeamData} />

            <div className="flex justify-end mt-6 gap-6">
              <PrimaryButton
                type="button"
                onClick={async () => {
                  try {
                    const newTeam = await dispatch(createTeamAsync(newTeamData));
                    if (newTeam?.id) {
                      update({ ...formData, team: newTeam.id });
                    }
                    setShowTeamModal(false);
                  } catch (e) {
                    // Optional error handling
                  }
                }}
              >
                {t("common.save")}
              </PrimaryButton>

              <DangerButton type="button" onClick={() => setShowTeamModal(false)}>
                {t("common.cancel")}
              </DangerButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
