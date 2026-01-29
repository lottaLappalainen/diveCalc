import db from "../config/databaseConnect.js";

const mapRow = (r) => ({
  id: r.event_id,
  competitionId: r.competition_id,
  category: r.event_category,
  eventType: r.event_type,
  rulesetId: r.event_ruleset_id,
  seriesId: r.event_series_id,
  eventName: r.event_name,
  eventNumber: r.event_number,
  competitionType: r.event_competition_type,
  startTime: r.event_starttime,
  endTime: r.event_endtime,
  rulesetData: r.event_ruleset_json,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export default class EventService {
  static async create(eventData) {
    const {
      competitionId,
      category = null,
      eventType = null,
      rulesetId = null,
      seriesId = null,
      eventName,
      eventNumber = null,
      competitionType = null,
      startTime = null,
      endTime = null,
      rulesetData = null,
    } = eventData;

    // Convert eventNumber to integer if it's a string, or null if invalid
    let eventNumberInt = null;
    if (eventNumber !== null && eventNumber !== undefined) {
      const parsed = parseInt(eventNumber, 10);
      eventNumberInt = isNaN(parsed) ? null : parsed;
    }

    const sql = `
      INSERT INTO events (
        competition_id, event_category, event_type, event_ruleset_id, event_series_id,
        event_name, event_number, event_competition_type, event_starttime, event_endtime,
        event_ruleset_json
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *
    `;
    const params = [
      competitionId,
      category,
      eventType,
      rulesetId,
      seriesId,
      eventName,
      eventNumberInt,
      competitionType,
      startTime,
      endTime,
      rulesetData ? JSON.stringify(rulesetData) : null,
    ];
    const { rows } = await db.query(sql, params);
    return mapRow(rows[0]);
  }

  static async findByCompetitionId(competitionId) {
    const result = await db.query(
      `SELECT * FROM events
       WHERE competition_id = $1
       ORDER BY event_starttime NULLS LAST, event_id`,
      [competitionId]
    );
    return result.rows.map(mapRow);
  }

  static async findById(id) {
    const result = await db.query("SELECT * FROM events WHERE event_id = $1", [
      id,
    ]);
    return result.rows[0] ? mapRow(result.rows[0]) : undefined;
  }

  static async update(id, eventData) {
    const map = {
      competitionId: ["competition_id"],
      category: ["event_category"],
      eventType: ["event_type"],
      rulesetId: ["event_ruleset_id"],
      seriesId: ["event_series_id"],
      eventName: ["event_name"],
      eventNumber: ["event_number"],
      competitionType: ["event_competition_type"],
      startTime: ["event_starttime"],
      endTime: ["event_endtime"],
      rulesetData: ["event_ruleset_json"],
    };

    const sets = [];
    const values = [];
    let idx = 1;

    for (const [key, cols] of Object.entries(map)) {
      if (eventData[key] !== undefined) {
        for (const col of cols) {
          sets.push(`${col} = $${idx++}`);
          if (key === "rulesetData") {
            values.push(JSON.stringify(eventData[key]));
          } else if (key === "eventNumber") {
            // Convert eventNumber to integer if it's a string, or null if invalid
            let eventNumberInt = null;
            if (eventData[key] !== null && eventData[key] !== undefined) {
              const parsed = parseInt(eventData[key], 10);
              eventNumberInt = isNaN(parsed) ? null : parsed;
            }
            values.push(eventNumberInt);
          } else {
            values.push(eventData[key]);
          }
        }
      }
    }

    if (sets.length === 0) {
      const current = await this.findById(id);
      return current;
    }

    const sql = `
      UPDATE events
         SET ${sets.join(", ")}
       WHERE event_id = $${idx}
       RETURNING *
    `;
    values.push(id);

    const result = await db.query(sql, values);
    return result.rows[0] ? mapRow(result.rows[0]) : undefined;
  }

  static async delete(id) {
    const result = await db.query(
      "DELETE FROM events WHERE event_id = $1 RETURNING *",
      [id]
    );
    return result.rows[0] ? mapRow(result.rows[0]) : undefined;
  }
}
