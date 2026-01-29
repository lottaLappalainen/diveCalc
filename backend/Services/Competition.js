import db from "../config/databaseConnect.js";

/** DB row -> API shape (camelCase) */
const mapRow = (r = {}) => ({
  id: r.comp_id,
  name: r.comp_title,
  startDate: r.comp_startdate,
  endDate: r.comp_enddate,
  location: r.comp_location,
  manager: r.comp_manager,
  webId: r.comp_webidentifier,
  ruleset: r.comp_ruleset ?? null,
  status: r.comp_status,
  createdAt: r.created_at ?? null,
  updatedAt: r.updated_at ?? null,
});

const normStatus = (v) => {
  if (v === true || v === false) return v;
  if (typeof v === "string") {
    const s = v.toLowerCase();
    if (s === "active") return true;
    if (s === "inactive") return false;
  }
  return undefined;
};

export default class CompetitionService {
  /** Create a new competition */
  static async create({
    name,
    startDate,
    endDate,
    location = "",
    manager = "",
    webId = "",
    ruleset = "",
    status = false,
  }) {
    const result = await db.query(
      `INSERT INTO competitions (
         comp_title, comp_startdate, comp_enddate, comp_location,
         comp_manager, comp_webidentifier, comp_ruleset, comp_status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [
        name?.trim() || name,
        startDate,
        endDate,
        location,
        manager,
        webId,
        ruleset,
        status,
      ]
    );
    return mapRow(result.rows[0]);
  }

  static async list() {
    const result = await db.query(
      `SELECT * FROM competitions ORDER BY comp_startdate DESC`
    );
    return result.rows.map(mapRow);
  }

  static async getById(id) {
    const result = await db.query(
      `SELECT * FROM competitions WHERE comp_id = $1`,
      [id]
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  }

  static async update(id, data = {}) {
    const fields = [];
    const values = [];
    let i = 1;

    const set = (col, val) => {
      fields.push(`${col} = $${i++}`);
      values.push(val);
    };

    if ("name" in data) set("comp_title", data.name);
    if ("startDate" in data) set("comp_startdate", data.startDate);
    if ("endDate" in data) set("comp_enddate", data.endDate);
    if ("location" in data) set("comp_location", data.location);
    if ("manager" in data) set("comp_manager", data.manager);
    if ("webId" in data) set("comp_webidentifier", data.webId);

    if ("ruleset" in data) set("comp_ruleset", data.ruleset || "");

    if ("status" in data) {
      const s = normStatus(data.status);
      set("comp_status", s !== undefined ? s : !!data.status);
    }

    if (fields.length === 0) {
      return this.getById(id);
    }

    const sql = `
      UPDATE competitions
         SET ${fields.join(", ")}
       WHERE comp_id = $${i}
       RETURNING *`;

    values.push(id);

    const result = await db.query(sql, values);
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  }

  static async delete(id) {
    const result = await db.query(
      `DELETE FROM competitions WHERE comp_id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  }
}
