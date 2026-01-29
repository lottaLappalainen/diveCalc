import db from "../config/databaseConnect.js";

class ResultsService {
  // Get all results for an event
  static async getResultsByEvent(eventId) {
    const result = await db.query(
      "SELECT * FROM results WHERE res_event_id = $1",
      [eventId]
    );
    return result.rows;
  }

  // Submit results for an event/diver
  static async submitResult(eventId, data) {
    const { diverId, scores, placement, perRound } = data;
    const result = await db.query(
      `INSERT INTO results (res_event_id, res_diver_id, res_scores, res_placement, res_per_round) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        eventId,
        diverId,
        JSON.stringify(scores),
        placement,
        JSON.stringify(perRound),
      ]
    );
    return result.rows[0];
  }

  // Update a diver's result
  static async updateResult(eventId, diverId, data) {
    const { scores, placement, perRound } = data;
    const result = await db.query(
      `UPDATE results SET res_scores = $1, res_placement = $2, res_per_round = $3 WHERE res_event_id = $4 AND res_diver_id = $5 RETURNING *`,
      [
        JSON.stringify(scores),
        placement,
        JSON.stringify(perRound),
        eventId,
        diverId,
      ]
    );
    return result.rows[0];
  }

  // Remove a diver's result
  static async deleteResult(eventId, diverId) {
    await db.query(
      "DELETE FROM results WHERE res_event_id = $1 AND res_diver_id = $2",
      [eventId, diverId]
    );
  }

  // Get leaderboard/rankings for an event (ordered by placement)
  static async getEventLeaderboard(eventId) {
    const result = await db.query(
      `SELECT 
        r.res_placement,
        r.res_scores,
        r.res_per_round,
        p.part_id,
        p.part_first_name,
        p.part_last_name,
        p.part_age,
        p.part_gender,
        t.team_name
      FROM results r
      JOIN participants p ON r.res_diver_id = p.part_id
      LEFT JOIN teams t ON p.part_team_id = t.team_id
      WHERE r.res_event_id = $1
      ORDER BY r.res_placement ASC`,
      [eventId]
    );
    return result.rows;
  }

  // Get results for a specific participant across all events
  static async getParticipantResults(participantId) {
    const result = await db.query(
      `SELECT 
        r.*,
        e.event_name,
        e.event_category,
        e.event_gender
      FROM results r
      JOIN events e ON r.res_event_id = e.event_id
      WHERE r.res_diver_id = $1
      ORDER BY r.res_created_at DESC`,
      [participantId]
    );
    return result.rows;
  }

  // Get competition-wide results (all events in a competition)
  static async getCompetitionResults(competitionId) {
    const result = await db.query(
      `SELECT 
        r.*,
        e.event_name,
        e.event_category,
        e.event_gender,
        p.part_first_name,
        p.part_last_name,
        t.team_name
      FROM results r
      JOIN events e ON r.res_event_id = e.event_id
      JOIN participants p ON r.res_diver_id = p.part_id
      LEFT JOIN teams t ON p.part_team_id = t.team_id
      WHERE e.event_competition_id = $1
      ORDER BY e.event_name, r.res_placement ASC`,
      [competitionId]
    );
    return result.rows;
  }

  // Get team standings for a competition
  static async getTeamStandings(competitionId) {
    const result = await db.query(
      `SELECT 
        t.team_id,
        t.team_name,
        COUNT(r.res_id) as total_participants,
        AVG(CAST(r.res_placement AS FLOAT)) as avg_placement,
        SUM(CASE WHEN r.res_placement = 1 THEN 1 ELSE 0 END) as first_places,
        SUM(CASE WHEN r.res_placement = 2 THEN 1 ELSE 0 END) as second_places,
        SUM(CASE WHEN r.res_placement = 3 THEN 1 ELSE 0 END) as third_places
      FROM teams t
      JOIN participants p ON t.team_id = p.part_team_id
      JOIN results r ON p.part_id = r.res_diver_id
      JOIN events e ON r.res_event_id = e.event_id
      WHERE e.event_competition_id = $1
      GROUP BY t.team_id, t.team_name
      ORDER BY first_places DESC, second_places DESC, third_places DESC, avg_placement ASC`,
      [competitionId]
    );
    return result.rows;
  }

  // Get statistics for an event
  static async getEventStatistics(eventId) {
    const result = await db.query(
      `SELECT 
        COUNT(*) as total_participants,
        AVG(CAST(res_scores::text AS FLOAT)) as avg_score,
        MAX(CAST(res_scores::text AS FLOAT)) as highest_score,
        MIN(CAST(res_scores::text AS FLOAT)) as lowest_score
      FROM results 
      WHERE res_event_id = $1`,
      [eventId]
    );
    return result.rows[0];
  }

  // Bulk submit results (useful for importing results)
  static async bulkSubmitResults(eventId, resultsData) {
    const client = await db.connect();
    try {
      await client.query("BEGIN");

      const insertedResults = [];
      for (const data of resultsData) {
        const { diverId, scores, placement, perRound } = data;
        const result = await client.query(
          `INSERT INTO results (res_event_id, res_diver_id, res_scores, res_placement, res_per_round) 
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [
            eventId,
            diverId,
            JSON.stringify(scores),
            placement,
            JSON.stringify(perRound),
          ]
        );
        insertedResults.push(result.rows[0]);
      }

      await client.query("COMMIT");
      return insertedResults;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // Check if results exist for an event
  static async hasResults(eventId) {
    const result = await db.query(
      "SELECT COUNT(*) as count FROM results WHERE res_event_id = $1",
      [eventId]
    );
    return parseInt(result.rows[0].count) > 0;
  }

  // Get a specific participant's result for an event
  static async getParticipantEventResult(eventId, participantId) {
    const result = await db.query(
      "SELECT * FROM results WHERE res_event_id = $1 AND res_diver_id = $2",
      [eventId, participantId]
    );
    return result.rows[0] || null;
  }

  // Clear all results for an event
  static async clearEventResults(eventId) {
    const result = await db.query(
      "DELETE FROM results WHERE res_event_id = $1 RETURNING *",
      [eventId]
    );
    return result.rows;
  }
}

export default ResultsService;
