import db from "../config/databaseConnect.js";

const mapRow = (r = {}) => ({
  id: r.part_id,
  competitionId: r.competition_id,
  firstName: r.part_first_name,
  lastName: r.part_last_name,
  dateOfBirth: r.part_date_of_birth,
  gender: r.part_gender,
  licenseNumber: r.part_license_number,
  comment: r.part_comment,
  allowedToCompete: r.part_status,
  team: r.part_team_id,
  secondaryTeam: r.part_secondary_team_id,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** Normalize team id inputs: "", undefined -> null; "12" -> 12 */
const normTeamId = (v) => {
  if (v === "" || v === undefined || v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * Accept either:
 * - dateOfBirth: 'YYYY-MM-DD'
 * - OR birthYear + birthMonth: numbers/strings -> 'YYYY-MM-01'
 */
const coerceDateOfBirth = ({ dateOfBirth, birthYear, birthMonth }) => {
  if (dateOfBirth) return dateOfBirth;
  if (birthYear && birthMonth) {
    const y = String(birthYear).padStart(4, "0");
    const m = String(birthMonth).padStart(2, "0");
    return `${y}-${m}-01`;
  }
  return null;
};

export default class ParticipantService {
  // LIST
  static async list({ q, team, competitionId, limit = 100, offset = 0 } = {}) {
    const values = [];
    const where = [];

    if (q) {
      values.push(`%${q}%`);
      // Use same placeholder for both first/last
      where.push(
        `(part_first_name ILIKE $${values.length} OR part_last_name ILIKE $${values.length})`
      );
    }

    if (team !== undefined && team !== null && team !== "") {
      values.push(Number(team));
      where.push(
        `(part_team_id = $${values.length} OR part_secondary_team_id = $${values.length})`
      );
    }

    if (competitionId !== undefined && competitionId !== null) {
      values.push(Number(competitionId));
      where.push(`competition_id = $${values.length}`);
    }

    values.push(Number(limit));
    values.push(Number(offset));

    const sql = `
      SELECT *
      FROM participants
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY part_last_name ASC, part_first_name ASC
      LIMIT $${values.length - 1} OFFSET $${values.length};
    `;

    const { rows } = await db.query(sql, values);
    return rows.map(mapRow);
  }

  // READ
  static async getById(id) {
    const { rows } = await db.query(
      `SELECT * FROM participants WHERE part_id = $1`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  // CREATE
  static async create(data) {
    const {
      firstName,
      lastName,
      gender = null,
      licenseNumber = null,
      comment = null,
      allowedToCompete = true,
      competitionId
    } = data;

    if (!competitionId) {
      throw new Error("competitionId is required to create a participant");
    }

    const dateOfBirth = coerceDateOfBirth(data);
    const team = normTeamId(data.team);
    const secondaryTeam = normTeamId(data.secondaryTeam);

    const { rows } = await db.query(
      `INSERT INTO participants (
        competition_id,
        part_first_name, part_last_name, part_date_of_birth, part_gender,
        part_license_number, part_comment, part_status, part_team_id, part_secondary_team_id
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *`,
      [
        competitionId,
        firstName,
        lastName,
        dateOfBirth,
        gender,
        licenseNumber,
        comment,
        allowedToCompete,
        team,
        secondaryTeam,
      ]
    );

    return mapRow(rows[0]);
  }

  // UPDATE (partial or full)
  static async update(id, data) {
    const fields = [];
    const values = [];
    let i = 1;

    const set = (col, val) => {
      fields.push(`${col} = $${i++}`);
      values.push(val);
    };

    if ("firstName" in data) set("part_first_name", data.firstName);
    if ("lastName" in data) set("part_last_name", data.lastName);

    if ("dateOfBirth" in data || ("birthYear" in data && "birthMonth" in data)) {
      set("part_date_of_birth", coerceDateOfBirth(data));
    }

    if ("gender" in data) set("part_gender", data.gender ?? null);
    if ("licenseNumber" in data) set("part_license_number", data.licenseNumber ?? null);
    if ("comment" in data) set("part_comment", data.comment ?? null);
    if ("allowedToCompete" in data) set("part_status", data.allowedToCompete);

    if ("team" in data) set("part_team_id", normTeamId(data.team));
    if ("secondaryTeam" in data) set("part_secondary_team_id", normTeamId(data.secondaryTeam));

    if (fields.length === 0) {
      return this.getById(id);
    }

    const sql = `
      UPDATE participants
         SET ${fields.join(", ")}
       WHERE part_id = $${i}
       RETURNING *;
    `;
    values.push(id);

    const { rows } = await db.query(sql, values);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  // DELETE
  static async delete(id) {
    const { rows } = await db.query(
      `DELETE FROM participants WHERE part_id = $1 RETURNING *`,
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  // BULK CREATE (import)
  static async bulkCreate(participants = []) {
    if (!Array.isArray(participants) || participants.length === 0) return [];

    const cols = [
      "competition_id",
      "part_first_name",
      "part_last_name",
      "part_date_of_birth",
      "part_gender",
      "part_license_number",
      "part_comment",
      "part_status",
      "part_team_id",
      "part_secondary_team_id",
    ];

    const values = [];
    const placeholders = participants.map((p, i) => {
      const base = i * cols.length;
      const dob = coerceDateOfBirth(p);
      const ps = cols.map((_, j) => `$${base + j + 1}`).join(", ");

      values.push(
        p.competitionId,
        p.firstName,
        p.lastName,
        dob,
        p.gender ?? null,
        p.licenseNumber ?? null,
        p.comment ?? null,
        p.allowedToCompete ?? true,
        normTeamId(p.team),
        normTeamId(p.secondaryTeam)
      );

      return `(${ps})`;
    });

    const sql = `
      INSERT INTO participants (${cols.join(", ")})
      VALUES ${placeholders.join(", ")}
      RETURNING *;
    `;

    const { rows } = await db.query(sql, values);
    return rows.map(mapRow);
  }
}
