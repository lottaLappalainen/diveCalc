import db from "../config/databaseConnect.js";

const mapRowUI = (r) => ({
  id: r.participant_id,
  eventId: r.event_id,
  participantId: r.participant_id,
  firstName: r.part_first_name || "",
  lastName: r.part_last_name || "",
  order: r.position || undefined, // UI expects 'order'
  startPoints: Number(r.start_points ?? 0),
  finalResult: Number(r.final_result ?? 0),
  rank: r.rank ?? 0,
  outsideCompetition: r.outside_competition ?? false,
  withdrew: r.withdrew ?? false,
  disqualified: r.disqualified ?? false,
  heat: r.heat ?? "",
});

export default class EventDiversService {
  static async list(eventId) {
    const { rows } = await db.query(
      `SELECT ed.*, p.part_first_name, p.part_last_name, p.part_team_id, t.team_name
         FROM event_divers ed
         JOIN participants p ON p.part_id = ed.participant_id
         LEFT JOIN teams t ON t.team_id = p.part_team_id
        WHERE ed.event_id = $1
        ORDER BY ed.position NULLS LAST, ed.id`,
      [eventId]
    );
    return rows.map((r) => ({
      ...mapRowUI(r),
      teamId: r.part_team_id,
      team: r.team_name || "—",
    }));
  }

  // get by participantId
  static async listByParticipant(participantId) {
    const { rows } = await db.query(
      `SELECT ed.*, p.part_first_name, p.part_last_name
         FROM event_divers ed
         JOIN participants p ON p.part_id = ed.participant_id
        WHERE ed.participant_id = $1`,
      [participantId]
    );
    return rows.map(mapRowUI);
  }

  static async add(eventId, participantId, position = null) {
    const { rows } = await db.query(
      `INSERT INTO event_divers (event_id, participant_id, position)
       VALUES ($1,$2,$3)
       ON CONFLICT (event_id, participant_id) DO NOTHING
       RETURNING *`,
      [eventId, participantId, position]
    );
    // After any mutation, return full list for convenience
    return this.list(eventId);
  }

  static async remove(eventId, participantId) {
    await db.query(
      `DELETE FROM event_divers WHERE event_id = $1 AND participant_id = $2`,
      [eventId, participantId]
    );
    return this.list(eventId);
  }

  static async update(eventId, participantId, patch = {}) {
    const cols = {
      position: "position",
      startPoints: "start_points",
      finalResult: "final_result",
      rank: "rank",
      outsideCompetition: "outside_competition",
      withdrew: "withdrew",
      disqualified: "disqualified",
      heat: "heat",
    };

    const sets = [];
    const values = [];
    let i = 1;

    for (const [k, col] of Object.entries(cols)) {
      if (k in patch) {
        sets.push(`${col} = $${i++}`);
        values.push(patch[k]);
      }
    }

    if (sets.length) {
      values.push(eventId, participantId);
      await db.query(
        `UPDATE event_divers
            SET ${sets.join(", ")}
          WHERE event_id = $${i++} AND participant_id = $${i}`,
        values
      );
    }
    return this.list(eventId);
  }

  static async reorder(eventId, orderedParticipantIds = []) {
    const updates = [];
    for (let idx = 0; idx < orderedParticipantIds.length; idx++) {
      const pid = orderedParticipantIds[idx];
      updates.push(
        db.query(
          `UPDATE event_divers SET position = $1
            WHERE event_id = $2 AND participant_id = $3`,
          [idx + 1, eventId, pid]
        )
      );
    }
    await Promise.all(updates);
    return this.list(eventId);
  }
}
