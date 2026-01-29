import db from '../config/databaseConnect.js';

class AgeCompensation {
    static async create(compensationData) {

        const { competitionId, ageGroup, minAge, maxAge, compensationFactor, description } = compensationData;

        const result = await db.query(
            `INSERT INTO age_compensations (competition_id, age_group, min_age, max_age, compensation_factor, description) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [ competitionId, ageGroup, minAge, maxAge, compensationFactor, description ]
        );

        return result.rows[ 0 ];
    }

    static async findByCompetitionId(competitionId) {

        const result = await db.query(
            'SELECT * FROM age_compensations WHERE competition_id = $1 ORDER BY min_age',
            [ competitionId ]
        );

        return result.rows;
    }

    static async update(id, compensationData) {

        const { ageGroup, minAge, maxAge, compensationFactor, description } = compensationData;

        const result = await db.query(
            `UPDATE age_compensations 
       SET age_group = $1, min_age = $2, max_age = $3, compensation_factor = $4, description = $5
       WHERE id = $6 RETURNING *`,
            [ ageGroup, minAge, maxAge, compensationFactor, description, id ]
        );

        return result.rows[ 0 ];
    }
}

export default AgeCompensation;
