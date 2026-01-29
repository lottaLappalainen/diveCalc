import db from "../config/databaseConnect.js";

const mapRowToTeam = (row = {}) => ({
  id: row.team_id,
  teamName: row.team_name,
  teamShortName: row.team_shortname,
  country: row.team_country_id,
  comment: row.team_comment ?? "",
  status: row.team_status === null ? true : row.team_status,
  competitionId: row.competition_id,
  createdAt: row.created_at ?? null,
  updatedAt: row.updated_at ?? null,
});

export default class TeamService {
  // List all teams
  static async list({ competitionId }) {
    const values = [];
    const where = [];
    if (competitionId !== undefined && competitionId !== null) {
      values.push(Number(competitionId));
      where.push(`competition_id = $${values.length}`);
    }
    const { rows } = await db.query(
      `SELECT * FROM teams ${
        where.length ? `WHERE ${where.join(" AND ")}` : ""
      } ORDER BY team_name ASC`,
      values
    );
    return rows.map(mapRowToTeam);
  }

  static async getById(id) {
    const { rows } = await db.query(
      `SELECT * FROM teams WHERE team_id = $1 LIMIT 1`,
      [id]
    );
    return rows[0] ? mapRowToTeam(rows[0]) : null;
  }

  static async create({
    teamName,
    teamShortName,
    country,
    comment = "",
    status = true,
    competitionId,
  }) {
    const { rows } = await db.query(
      `INSERT INTO teams
        (team_name, team_shortname, team_country_id, team_comment, team_status, competition_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [teamName, teamShortName, country, comment, status, competitionId]
    );
    return mapRowToTeam(rows[0]);
  }

  static async update(id, patch = {}) {
    // Dynamic SET builder for partial updates
    const fields = [];
    const values = [];
    let i = 1;

    const push = (col, val) => {
      fields.push(`${col} = $${i++}`);
      values.push(val);
    };

    if (patch.teamName !== undefined) push("team_name", patch.teamName);
    if (patch.teamShortName !== undefined)
      push("team_shortname", patch.teamShortName);
    if (patch.country !== undefined) push("team_country_id", patch.country);
    if (patch.comment !== undefined) push("team_comment", patch.comment ?? "");
    if (patch.status !== undefined) push("team_status", patch.status);

    if (fields.length === 0) {
      // Nothing to change: return current
      return await this.getById(id);
    }

    const sql = `
      UPDATE teams
         SET ${fields.join(", ")}
       WHERE team_id = $${i}
       RETURNING *`;

    values.push(id);

    const { rows } = await db.query(sql, values);
    return rows[0] ? mapRowToTeam(rows[0]) : null;
  }

  static async delete(id) {
    const { rows } = await db.query(
      `DELETE FROM teams WHERE team_id = $1 RETURNING *`,
      [id]
    );
    return rows[0] ? mapRowToTeam(rows[0]) : null;
  }
}
