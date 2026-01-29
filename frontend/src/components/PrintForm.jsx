import "../styles/components.css";
import "../styles/print.css";

export default function PrintForm({
  t,
  language,
  printTo,
  printType,
  printFrom,
  selectedDate,
  selectedEvent,
  selectedGroup,
  selectedDiver,
  showEvents,
  sortedEvents,
  eventGroups,
  filteredEventsForDive,
  filteredDiversForDive,
  renderPrintFromOptions,
  handlePrint,
  setPrintTo,
  setLanguage,
  setPrintType,
  setPrintFrom,
  setSelectedDate,
  setSelectedEvent,
  setSelectedGroup,
  setSelectedDiver,
  setShowEvents,
}) {
  return (
    <form
      className="print-form"
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
      {/* Top grid: core settings */}
      <div className="print-grid">
        <div className="form-group">
          <label className="form-label">{t("print.printTo")}</label>
          <select
            className="form-select"
            value={printTo}
            onChange={(e) => setPrintTo(e.target.value)}
          >
            <option value="display">{t("print.displayFile")}</option>
            <option value="print">{t("print.print")}</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">{t("print.language")}</label>
          <select
            className="form-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="fi">Suomi</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">{t("print.printWhat")}</label>
          <select
            className="form-select"
            value={printType}
            onChange={(e) => setPrintType(e.target.value)}
          >
            <option value="schedule">{t("print.schedule")}</option>
            <option value="judgeList">{t("print.judgeList")}</option>
            <option value="diveList">{t("print.diveList")}</option>
          </select>
        </div>
        
        <div className="form-group">
          <label className="form-label">{t("print.printFrom")}</label>
          <select
            className="form-select"
            value={printFrom}
            onChange={(e) => setPrintFrom(e.target.value)}
          >
            {renderPrintFromOptions()}
          </select>
        </div>
      </div>

      {printFrom === "day" && (
        <div className="form-group">
          <label className="form-label">
            {language === "fi" ? "Valitse päivä" : "Select a day"}
          </label>
          <input
            type="date"
            className="form-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      )}

      {printType === "judgeList" && printFrom === "event" && (
        <div className="form-group">
          <label className="form-label">{t("print.events")}</label>
          <select
            className="form-select"
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
          >
            <option value="">{t("print.selectEvent")}</option>
            {sortedEvents.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.eventName}
              </option>
            ))}
          </select>
        </div>
      )}

      {printType === "judgeList" && printFrom === "group" && (
        <div className="form-group">
          <label className="form-label">{t("print.groups")}</label>
          <input
            type="text"
            className="form-input"
            placeholder={language === "fi" ? "Ryhmä" : "Group name"}
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
          />
        </div>
      )}

      {printType === "judgeList" && (
        <div className="form-group print-checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              className="checkbox"
              checked={showEvents}
              onChange={(e) => setShowEvents(e.target.checked)}
            />{" "}
            {language === "fi" ? "Näytä lajit" : "Show events"}
          </label>
        </div>
      )}

      {printType === "diveList" && (
        <div className="print-section">
          <h3 className="print-section-title">
            {t("print.diveFilters")}
          </h3>

          <div className="print-grid">
            {printFrom === "group" && (
              <div className="form-group">
                <label className="form-label">{t("print.eventGroups")}</label>
                <select
                  className="form-select"
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                >
                  <option value="">{t("print.selectGroup")}</option>
                  {eventGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(printFrom === "event" ||
              (printFrom === "diver" && selectedGroup)) && (
              <div className="form-group">
                <label className="form-label">{t("print.events")}</label>
                <select
                  className="form-select"
                  value={selectedEvent}
                  onChange={(e) => setSelectedEvent(e.target.value)}
                >
                  <option value="">{t("print.selectEvent")}</option>
                  {filteredEventsForDive.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.eventName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {printFrom === "diver" && selectedEvent && (
              <div className="form-group">
                <label className="form-label">{t("print.divers")}</label>
                <select
                  className="form-select"
                  value={selectedDiver}
                  onChange={(e) => setSelectedDiver(e.target.value)}
                >
                  <option value="">{t("print.selectDiver")}</option>
                  {filteredDiversForDive.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.lastName} {d.firstName}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="print-actions">
        <button
          type="button"
          onClick={handlePrint}
          className="btn-primary"
        >
          {t("print.printButton")}
        </button>
      </div>
    </form>
  );
}
