import db from "../config/databaseConnect.js";

/** Map a single DB row (from the LEFT JOIN) into a group accumulator */
const baseFromRow = (r = {}) => ({
  id: r.id,
  competitionId: r.competition_id,
  name: r.name,
  description: r.description,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  eventIds: [],
});

/** Fold joined rows (group repeated, event_id varying) into distinct groups */
const rowsToGroups = (rows = []) => {
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.id)) map.set(r.id, baseFromRow(r));
    if (r.event_id != null) map.get(r.id).eventIds.push(r.event_id);
  }
  return Array.from(map.values());
};

export default class EventGroupService {
  /** Get all groups for a competition (with eventIds) */
  static async listByCompetition(competitionId) {
    const sql = `
      SELECT g.*, ege.event_id
        FROM event_groups g
        LEFT JOIN event_group_events ege ON ege.group_id = g.id
       WHERE g.competition_id = $1
       ORDER BY g.id ASC
    `;
    const { rows } = await db.query(sql, [competitionId]);
    return rowsToGroups(rows);
  }

  /** Get a single group by id (with eventIds) */
  static async getById(id) {
    const sql = `
      SELECT g.*, ege.event_id
        FROM event_groups g
        LEFT JOIN event_group_events ege ON ege.group_id = g.id
       WHERE g.id = $1
    `;
    const { rows } = await db.query(sql, [id]);
    const groups = rowsToGroups(rows);
    return groups[0] ?? null;
  }

  /** Create a group and (optionally) attach events */
  static async create({ competitionId, name, description = "", eventIds = [] }) {
    // create group
    const ins = `
      INSERT INTO event_groups (competition_id, name, description)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const { rows: [g] } = await db.query(ins, [competitionId, name, description]);

    // Attach events (moving them if already in some other group, thanks to UNIQUE(event_id))
    if (Array.isArray(eventIds) && eventIds.length) {
      const values = eventIds.map((_, i) => `($1, $${i + 2})`).join(", ");
      const params = [g.id, ...eventIds];
      const attach = `
        INSERT INTO event_group_events (group_id, event_id)
        VALUES ${values}
        ON CONFLICT (event_id) DO UPDATE SET group_id = EXCLUDED.group_id
      `;
      await db.query(attach, params);
    }

    return this.getById(g.id);
  }

  /** Update name/description of a group */
  static async update(id, { name, description } = {}) {
    const fields = [];
    const vals = [];
    let i = 1;

    if (typeof name === "string") {
      fields.push(`name = $${i++}`);
      vals.push(name);
    }
    if (typeof description === "string") {
      fields.push(`description = $${i++}`);
      vals.push(description);
    }

    if (fields.length) {
      const sql = `UPDATE event_groups SET ${fields.join(", ")} WHERE id = $${i} RETURNING *`;
      vals.push(id);
      await db.query(sql, vals);
    }

    return this.getById(id);
  }

  /** Delete a group (cascade removes membership) */
  static async delete(id) {
    const sql = `DELETE FROM event_groups WHERE id = $1 RETURNING *`;
    const { rows: [deleted] } = await db.query(sql, [id]);
    return !!deleted;
  }

  /** Add (or move) an event into the group */
  static async addEvent(groupId, eventId) {
    // rely on DB trigger ensure_same_competition() to reject cross-competition attach
    const sql = `
      INSERT INTO event_group_events (group_id, event_id)
      VALUES ($1, $2)
      ON CONFLICT (event_id) DO UPDATE SET group_id = EXCLUDED.group_id
    `;
    await db.query(sql, [groupId, eventId]);
    return this.getById(groupId);
  }

  /** Remove a specific event from the group */
  static async removeEvent(groupId, eventId) {
    const sql = `DELETE FROM event_group_events WHERE group_id = $1 AND event_id = $2`;
    await db.query(sql, [groupId, eventId]);
    return this.getById(groupId);
  }
}
