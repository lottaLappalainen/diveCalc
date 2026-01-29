import db from "../config/databaseConnect.js";

// Map database row to normalized object
const mapRow = (r = {}) => {
  if (!r) return null;
  return {
    id: r.event_judge_id ?? r.id,
    competitionId: r.competition_id ?? r.competitionId,
    eventId: r.event_id ?? r.eventId,
    judgeId: r.judge_id ?? r.judgeId,
    seatNumber:
      r.seat_number === undefined
        ? r.seatNumber ?? null
        : r.seat_number,
    role: r.role ?? null,
    isHeadJudge:
      typeof r.is_head_judge === "boolean"
        ? r.is_head_judge
        : !!r.isHeadJudge,
    // Optional joined judge info:
    firstName: r.judge_first_name ?? r.firstName ?? undefined,
    lastName: r.judge_last_name ?? r.lastName ?? undefined,
    team: r.judge_team_id ?? r.team ?? undefined,
    createdAt: r.created_at ?? r.createdAt ?? null,
    updatedAt: r.updated_at ?? r.updatedAt ?? null,
  };
}

export default class EventJudgesService {

  /** List assignments for an event (includes judge name/team) */
  static async listByEvent(eventId) {
    const { rows } = await db.query(
      `SELECT ej.event_judge_id, ej.competition_id, ej.event_id, ej.judge_id,
              ej.seat_number, ej.role, ej.is_head_judge,
              j.judge_first_name, j.judge_last_name, j.judge_team_id,
              ej.created_at, ej.updated_at
       FROM event_judges ej
       JOIN judges j ON j.judge_id = ej.judge_id
       WHERE ej.event_id = $1
       ORDER BY COALESCE(ej.seat_number, 9999), j.judge_last_name, j.judge_first_name`,
      [eventId]
    );
    return rows.map(mapRow);
  }

  /** List assignments for a judge (includes event info) */
  static async listByJudge(judgeId) {
    const { rows } = await db.query(
      `SELECT ej.event_judge_id, ej.competition_id, ej.event_id, ej.judge_id,
              ej.seat_number, ej.role, ej.is_head_judge,
              j.judge_first_name, j.judge_last_name, j.judge_team_id,
              ej.created_at, ej.updated_at
       FROM event_judges ej
       JOIN judges j ON j.judge_id = ej.judge_id
       WHERE ej.judge_id = $1
       ORDER BY ej.event_id`,
      [judgeId]
    );
    return rows.map(mapRow);
  }

  /** Assign (or upsert) a judge to an event */
  static async assign({
    competitionId,
    eventId,
    judgeId,
    seatNumber = null,
    role = null,
    isHeadJudge = false,
  }) {
    const { rows } = await db.query(
      `INSERT INTO event_judges
         (competition_id, event_id, judge_id, seat_number, role, is_head_judge)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT ON CONSTRAINT uq_event_judge DO UPDATE
         SET seat_number   = EXCLUDED.seat_number,
             role          = EXCLUDED.role,
             is_head_judge = EXCLUDED.is_head_judge
       RETURNING event_judge_id, competition_id, event_id, judge_id,
                 seat_number, role, is_head_judge, created_at, updated_at`,
      [
        competitionId,
        eventId,
        judgeId,
        seatNumber === "" ? null : seatNumber,
        role,
        !!isHeadJudge,
      ]
    );
    return this.listByEvent(eventId);
  }

  /** Update one assignment (by assignment id) */
  static async update(id, { seatNumber = null, role = null, isHeadJudge = false }) {
    const { rows } = await db.query(
      `UPDATE event_judges
         SET seat_number   = $2,
             role          = $3,
             is_head_judge = $4
       WHERE event_judge_id = $1
       RETURNING event_judge_id, competition_id, event_id, judge_id,
                 seat_number, role, is_head_judge, created_at, updated_at`,
      [id, seatNumber === "" ? null : seatNumber, role, !!isHeadJudge]
    );
    return this.listByEvent(rows[0].event_id);
  }

  /** Remove one assignment (by assignment id) */
  static async remove(id) {
    const { rows } = await db.query(
      `DELETE FROM event_judges
       WHERE event_judge_id = $1
       RETURNING event_judge_id`,
      [id]
    );
    return this.listByEvent(rows[0].event_id);
  }

  /**
   * Bulk set panel: replace all judges for an event with given list.
   * judges = [{ judgeId, seatNumber, role, isHeadJudge }, ...]
   * Returns full list for the event.
   */
  static async setPanel(eventId, competitionId, judges = []) {
    await db.query("BEGIN");
    try {
      // Clear existing panel for this event
      await db.query(`DELETE FROM event_judges WHERE event_id = $1`, [eventId]);

      // Insert new rows
      for (const j of judges) {
        const judgeId = Number(j.judgeId);
        if (!judgeId) continue;
        const seatNumber =
          j.seatNumber === undefined || j.seatNumber === "" ? null : Number(j.seatNumber);
        const role = j.role ?? null;
        const isHeadJudge = !!j.isHeadJudge;

        await db.query(
          `INSERT INTO event_judges
             (competition_id, event_id, judge_id, seat_number, role, is_head_judge)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [competitionId, eventId, judgeId, seatNumber, role, isHeadJudge]
        );
      }

      await db.query("COMMIT");
      return this.listByEvent(eventId);
    } catch (err) {
      await db.query("ROLLBACK");
      throw err;
    }
  }
}
