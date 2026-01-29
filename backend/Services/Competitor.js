import db from '../config/databaseConnect.js';


class Competitor {
    static async create(competitorData) {

        const { competitionId, firstName, lastName, dateOfBirth, gender, club, country } = competitorData;

        const result = await db.query(
            `INSERT INTO competitors (competition_id, first_name, last_name, date_of_birth, gender, club, country) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [ competitionId, firstName, lastName, dateOfBirth, gender, club, country ]
        );

        return result.rows[ 0 ];
    }

    static async findByCompetitionId(competitionId) {
        const result = await db.query(
            `SELECT c.*, 
              COALESCE(
                json_agg(DISTINCT e.*) FILTER (WHERE e.id IS NOT NULL), 
                '[]'
              ) as events
       FROM competitors c
       LEFT JOIN competitor_events ce ON c.id = ce.competitor_id
       LEFT JOIN events e ON ce.event_id = e.id
       WHERE c.competition_id = $1
       GROUP BY c.id
       ORDER BY c.last_name, c.first_name`,
            [ competitionId ]
        );
        return result.rows;
    }

    static async findById(id) {
        const result = await db.query(
            'SELECT * FROM competitors WHERE id = $1',
            [ id ]
        );
        return result.rows[ 0 ];
    }

    static async update(id, competitorData) {
        const { firstName, lastName, dateOfBirth, gender, club, country } = competitorData;

        const result = await db.query(
            `UPDATE competitors 
       SET first_name = $1, last_name = $2, date_of_birth = $3, gender = $4, 
           club = $5, country = $6
       WHERE id = $7 RETURNING *`,
            [ firstName, lastName, dateOfBirth, gender, club, country, id ]
        );

        return result.rows[ 0 ];
    }

    static async addToEvent(competitorId, eventId) {
        const result = await db.query(
            'INSERT INTO competitor_events (competitor_id, event_id) VALUES ($1, $2) RETURNING *',
            [ competitorId, eventId ]
        );
        return result.rows[ 0 ];
    }

    static async removeFromEvent(competitorId, eventId) {
        const result = await db.query(
            'DELETE FROM competitor_events WHERE competitor_id = $1 AND event_id = $2 RETURNING *',
            [ competitorId, eventId ]
        );
        return result.rows[ 0 ];
    }

}

export default Competitor;
