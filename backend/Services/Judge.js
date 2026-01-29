import db from "../config/databaseConnect.js";

// Map database row to object
const mapRow = (r = {}) => {
  if (!r) return null;
  return {
    id: r.judge_id ?? r.id,
    firstName: r.judge_first_name ?? r.firstName,
    lastName: r.judge_last_name ?? r.lastName,
    team: r.judge_team_id ?? r.team ?? null,
    competitionId: r.competition_id ?? r.competitionId ?? null,
    createdAt: r.created_at ?? r.createdAt ?? null,
    updatedAt: r.updated_at ?? r.updatedAt ?? null,
  };
}

export default class JudgeService {
  /** Create a judge */
  static async create({ firstName, lastName, team = null, competitionId = null }) {
    const { rows } = await db.query(
      `INSERT INTO judges (judge_first_name, judge_last_name, judge_team_id, competition_id)
       VALUES ($1, $2, $3, $4)
       RETURNING judge_id, judge_first_name, judge_last_name, judge_team_id, competition_id, created_at, updated_at`,
      [firstName, lastName, team === "" ? null : team, competitionId]
    );
    return mapRow(rows[0]);
  }

  /** List all judges */
  static async list(competitionId = null) {
    let rows;
    if (competitionId) {
      const result = await db.query(
        `SELECT judge_id, judge_first_name, judge_last_name, judge_team_id, competition_id, created_at, updated_at
         FROM judges
         WHERE competition_id = $1
         ORDER BY judge_last_name, judge_first_name`,
        [competitionId]
      );
      rows = result.rows;
    } else {
      const result = await db.query(
        `SELECT judge_id, judge_first_name, judge_last_name, judge_team_id, competition_id, created_at, updated_at
         FROM judges
         ORDER BY judge_last_name, judge_first_name`
      );
      rows = result.rows;
    }
    return rows.map(mapRow);
  }

  /** Get a single judge by id */
  static async getById(id) {
    const { rows } = await db.query(
      `SELECT judge_id, judge_first_name, judge_last_name, judge_team_id, competition_id, created_at, updated_at
       FROM judges
       ORDER BY judge_last_name, judge_first_name`
    );
    return rows.map(mapRow);
  }

  /** Get a single judge by id */
  static async getById(id) {
    const { rows } = await db.query(
      `SELECT judge_id, judge_first_name, judge_last_name, judge_team_id, competition_id, created_at, updated_at
       FROM judges WHERE judge_id = $1`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  /** Update judge fields (partial) */
  static async update(id, { firstName = null, lastName = null, team = undefined, competitionId = null }) {
    const teamValue = team === "" ? null : team;
    const compValue = competitionId === undefined ? null : competitionId;
    const { rows } = await db.query(
      `UPDATE judges
         SET judge_first_name = COALESCE($2, judge_first_name),
             judge_last_name  = COALESCE($3, judge_last_name),
             judge_team_id    = $4,
             competition_id   = COALESCE($5, competition_id)
       WHERE judge_id = $1
       RETURNING judge_id, judge_first_name, judge_last_name, judge_team_id, competition_id, created_at, updated_at`,
      [id, firstName, lastName, teamValue, compValue]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  /** Delete a judge (returns deleted id or null) */
  static async delete(id) {
    const { rows } = await db.query(
      `DELETE FROM judges
       WHERE judge_id = $1
       RETURNING judge_id`,
      [id]
    );
    return rows[0] ? { id: rows[0].judge_id } : null;
  }
}
