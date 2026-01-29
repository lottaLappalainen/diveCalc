import db from "../config/databaseConnect.js";

const mapRow = (r = {}) => ({
  id: r.dive_id,
  eventId: r.event_id,
  participantId: r.participant_id,
  diveNumber: r.dive_number,
  diveCode: r.dive_code,
  diveHeight: r.dive_height,
  diveDifficulty: r.dive_difficulty,
  diveDescription: r.dive_description,
  diveGroups: r.dive_groups,
  diveDirections: r.dive_directions,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export default class DiveService {
  /**
   * List dives for a given event + participant, ordered by dive_number.
   */
  static async listForDiver(eventId, participantId) {
    const { rows } = await db.query(
      `
      SELECT *
        FROM dives
       WHERE event_id = $1
         AND participant_id = $2
       ORDER BY dive_number ASC, dive_id ASC
      `,
      [Number(eventId), Number(participantId)]
    );
    return rows.map(mapRow);
  }

  /**
   * Replace all dives for (eventId, participantId) with the given list.
   *
   * Expects dives as an array of objects:
   * {
   *   diveNumber?: number,
   *   diveCode: string,
   *   diveHeight?: number | string | null,
   *   diveDifficulty?: number | string | null,
   *   diveDescription?: string | null,
   *   diveGroups?: string | null,
   *   diveDirections?: string | null
   * }
   */
  static async replaceForDiver(eventId, participantId, dives = []) {
    const evId = Number(eventId);
    const partId = Number(participantId);

    await db.query("BEGIN");
    try {
      // Clear existing dives for this event + diver
      await db.query(
        `DELETE FROM dives WHERE event_id = $1 AND participant_id = $2`,
        [evId, partId]
      );

      if (Array.isArray(dives) && dives.length > 0) {
        const cols = [
          "event_id",
          "participant_id",
          "dive_number",
          "dive_code",
          "dive_height",
          "dive_difficulty",
          "dive_description",
          "dive_groups",
          "dive_directions",
        ];

        const values = [];
        const placeholders = dives.map((d, idx) => {
          const base = idx * cols.length;

          const diveNumber =
            d.diveNumber != null ? Number(d.diveNumber) : idx + 1;

          const diveCode = String(d.diveCode || "").trim();

          const heightRaw = d.diveHeight;
          const diveHeight =
            heightRaw === "" || heightRaw == null
              ? null
              : Number(heightRaw);

          const diffRaw = d.diveDifficulty;
          const diveDifficulty =
            diffRaw === "" || diffRaw == null
              ? null
              : Number(diffRaw);

          const diveDescription =
            d.diveDescription != null ? String(d.diveDescription) : null;

          const diveGroups =
            d.diveGroups != null ? String(d.diveGroups) : null;

          const diveDirections =
            d.diveDirections != null ? String(d.diveDirections) : null;

          values.push(
            evId,
            partId,
            diveNumber,
            diveCode,
            diveHeight,
            diveDifficulty,
            diveDescription,
            diveGroups,
            diveDirections
          );

          const placeholdersForRow = cols
            .map((_, j) => `$${base + j + 1}`)
            .join(", ");

          return `(${placeholdersForRow})`;
        });

        const insertSql = `
          INSERT INTO dives (${cols.join(", ")})
          VALUES ${placeholders.join(", ")}
          RETURNING *;
        `;

        const { rows } = await db.query(insertSql, values);
        await db.query("COMMIT");
        return rows.map(mapRow);
      } else {
        // No dives → just commit deletion
        await db.query("COMMIT");
        return [];
      }
    } catch (err) {
      await db.query("ROLLBACK");
      console.error("Error replacing dives for diver:", err);
      throw err;
    }
  }

  /**
   * Delete all dives for a diver in an event.
   */
  static async deleteForDiver(eventId, participantId) {
    const { rows } = await db.query(
      `
      DELETE FROM dives
       WHERE event_id = $1
         AND participant_id = $2
       RETURNING *;
      `,
      [Number(eventId), Number(participantId)]
    );
    return rows.map(mapRow);
  }

  /**
   * Get a single dive by ID.
   */
  static async getById(id) {
    const { rows } = await db.query(
      `SELECT * FROM dives WHERE dive_id = $1`,
      [Number(id)]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  /**
   * Partial update of a single dive by ID.
   *
   * patch may contain: diveNumber, diveCode, diveHeight, diveDifficulty,
   *                    diveDescription, diveGroups, diveDirections
   */
  static async updateById(id, patch = {}) {
    const fields = [];
    const values = [];
    let i = 1;

    const set = (col, val) => {
      fields.push(`${col} = $${i++}`);
      values.push(val);
    };

    if ("diveNumber" in patch) {
      set("dive_number", Number(patch.diveNumber));
    }

    if ("diveCode" in patch) {
      const code = String(patch.diveCode || "").trim();
      set("dive_code", code);
    }

    if ("diveHeight" in patch) {
      const h =
        patch.diveHeight === "" || patch.diveHeight == null
          ? null
          : Number(patch.diveHeight);
      set("dive_height", h);
    }

    if ("diveDifficulty" in patch) {
      const dd =
        patch.diveDifficulty === "" || patch.diveDifficulty == null
          ? null
          : Number(patch.diveDifficulty);
      set("dive_difficulty", dd);
    }

    if ("diveDescription" in patch) {
      const desc =
        patch.diveDescription != null ? String(patch.diveDescription) : null;
      set("dive_description", desc);
    }

    if ("diveGroups" in patch) {
      const groups =
        patch.diveGroups != null ? String(patch.diveGroups) : null;
      set("dive_groups", groups);
    }

    if ("diveDirections" in patch) {
      const directions =
        patch.diveDirections != null ? String(patch.diveDirections) : null;
      set("dive_directions", directions);
    }

    if (fields.length === 0) {
      return this.getById(id);
    }

    const sql = `
      UPDATE dives
         SET ${fields.join(", ")}
       WHERE dive_id = $${i}
       RETURNING *;
    `;
    values.push(Number(id));

    const { rows } = await db.query(sql, values);
    return rows[0] ? mapRow(rows[0]) : null;
  }
}
