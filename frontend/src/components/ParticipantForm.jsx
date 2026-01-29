import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { createTeamAsync } from "../actions/thunk/teamAsyncActions";
import TeamSelect from "./TeamSelect";
import { useTranslation } from "react-i18next";
import Modal from "./Modal";
import TeamForm from "./TeamForm";
import PrimaryButton from "./ui/PrimaryButton";
import DangerButton from "./ui/DangerButton";

export default function ParticipantForm({ initialData = {}, onChange }) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    team: null,
    secondaryTeam: null,
    birthMonth: "",
    birthYear: "",
    comment: "",
    allowedToCompete: true,
    ...initialData,
  });
  // Modal state for Team Creation
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [newTeamData, setNewTeamData] = useState({});

  useEffect(() => {
    setFormData((prev) => ({ ...prev, ...initialData }));
  }, [initialData]);

  const update = useCallback(
    (updated) => {
      setFormData(updated);
      onChange?.(updated);
    },
    [onChange]
  );

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked } = e.target;
      update({ ...formData, [name]: type === "checkbox" ? checked : value });
    },
    [formData, update]
  );

  // Generate years (e.g. from 1950–current year)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 80 }, (_, i) => currentYear - i);

  // Months 1–12
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="px-12 py-4 bg-white rounded-xl shadow-md mb-4">
      {/* First Name */}
      <div className="mb-4">
        <label className="text-gray-800 font-medium mb-1 block">
          {t("participantForm.firstName")}
        </label>
        <input
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                   focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
        />
      </div>

      {/* Last Name */}
      <div className="mb-4">
        <label className="text-gray-800 font-medium mb-1 block">
          {t("participantForm.lastName")}
        </label>
        <input
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                   focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
        />
      </div>

      {/* Birth Info Row */}
      <div className="grid grid-cols-12 gap-6 mb-4">
        {/* Birth Month */}
        <div className="col-span-6">
          <label className="text-gray-800 font-medium block mb-1">
            {t("participantForm.birthMonth")}
          </label>
          <select
            name="birthMonth"
            value={formData.birthMonth}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                     focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
          >
            <option value="">{t("participantForm.selectMonth")}</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Birth year */}
        <div className="col-span-6">
          <label className="text-gray-800 font-medium block mb-1">
            {t("participantForm.birthYear")}
          </label>
          <select
            name="birthYear"
            value={formData.birthYear}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                     focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
          >
            <option value="">{t("participantForm.selectYear")}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <TeamSelect
        label={t("participantForm.team")}
        name="team"
        value={formData.team}
        onChange={(teamId) => update({ ...formData, team: teamId })}
        required
        allowCreate={() => setShowTeamModal(true)} // OPEN MODAL
        helperText={t("teams.helperText")}
      />

      <TeamSelect
        label={t("participantForm.secondaryTeam")}
        name="secondaryTeam"
        value={formData.secondaryTeam}
        onChange={(teamId) => update({ ...formData, secondaryTeam: teamId })}
        helperText={t("participantForm.optional")}
        allowCreate={false}
      />

      {/* Comment */}
      <div className="mb-4">
        <label className="text-gray-800 font-medium mb-1 block"></label>
        {t("participantForm.comment")}:
        <textarea
          name="comment"
          value={formData.comment}
          onChange={handleChange}
          rows={2}
          className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                   focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
        />
      </div>

      {/* Allowed to Compete */}
      <div className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          name="allowedToCompete"
          checked={formData.allowedToCompete}
          onChange={handleChange}
          className="w-5 h-5 cursor-pointer accent-blue-600"
        />
        <label className="text-gray-800 font-medium">
          {t("participantForm.allowedToCompete")}
        </label>
      </div>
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
                    const newTeam = await dispatch(
                      createTeamAsync(newTeamData)
                    );
                    if (newTeam?.id) {
                      update({ ...formData, team: newTeam.id });
                    }
                    setShowTeamModal(false);
                  } catch {
                    // Optionally handle error
                  }
                }}
              >
                {t("common.save")}
              </PrimaryButton>

              <DangerButton
                type="button"
                onClick={() => setShowTeamModal(false)}
              >
                {t("common.cancel")}
              </DangerButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
