import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function JudgeScoringView({ canSend, onSendScore }) {
  const { t } = useTranslation();
  const [inputValue, setInputValue] = useState("");
  const [convertedScore, setConvertedScore] = useState(null);

  useEffect(() => {
    if (!canSend) {
      setInputValue("");
      setConvertedScore(null);
    }
  }, [canSend]);

  const handleInputChange = (e) => {
    let value = e.target.value.replace(/[^0-9]/g, "");
    let num = null;

    if (value === "10") {
      num = 10;
    } else if (/^[1-9]$/.test(value)) {
      num = parseInt(value);
    } else if (/^(\d)\1$/.test(value) && parseInt(value[0]) >= 1 && parseInt(value[0]) <= 9) {
      num = parseInt(value[0]) + 0.5;
    } else {
      num = null;
    }

    setInputValue(value);
    setConvertedScore(num);
  };

  const handleSend = () => {
    if (convertedScore !== null && canSend) {
      onSendScore(convertedScore);
      setInputValue("");
      setConvertedScore(null);
    }
  };

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: 16,
        borderRadius: 8,
        maxWidth: 300,
      }}
    >
      <h2>{t("scoring.judgeViewTitle")}</h2>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        disabled={!canSend}
        placeholder={
          canSend
            ? t("scoring.enterScorePlaceholder")
            : t("scoring.waitingForRequest")
        }
      />
      <button onClick={handleSend} disabled={!canSend || convertedScore === null}>
        {t("scoring.sendScore")}
      </button>
      {convertedScore !== null && (
        <p style={{ marginTop: 8 }}>
          {t("scoring.converted")}: <strong>{convertedScore.toFixed(1)}</strong>
        </p>
      )}
    </div>
  );
}
