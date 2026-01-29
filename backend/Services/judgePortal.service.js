import {
    EVENT_ID,
    MOCK_DIVES,
    MOCK_EVENT_JUDGES,
    MOCK_JUDGES,
    MOCK_PARTICIPANTS,
    MOCK_TEAMS,
    PARTICIPANTS_IN_EVENT,
    TOTAL_ROUNDS,
    currentDiveState,
    scores,
} from './mockDatabase.js';

export function getJudgeDataBySeat(seatNumber) {
    const eventJudgeEntry = MOCK_EVENT_JUDGES.find(ej => ej.seat_number === seatNumber && ej.event_id === EVENT_ID);
    if (!eventJudgeEntry) return null;

    const judge = MOCK_JUDGES[ eventJudgeEntry.judge_id ];
    if (!judge) return null;

    return {
        id: judge.judge_id,
        name: `${judge.judge_first_name} ${judge.judge_last_name}`,
        seatNumber: seatNumber
    };
}

export function getCurrentDiveDetails() {
    const partId = PARTICIPANTS_IN_EVENT[ currentDiveState.participantIndex ];
    const participant = MOCK_PARTICIPANTS[ partId ];

    if (!participant) {
        return { isEndOfCompetition: true };
    }

    const team = MOCK_TEAMS[ participant.part_team_id ];

    const dive = MOCK_DIVES.find(d =>
        d.participant_id === partId &&
        d.event_id === EVENT_ID &&
        d.dive_number === currentDiveState.diveNumber
    );

    if (!dive) {
        return {
            isEndOfCompetition: true,
            participantName: `${participant.part_first_name} ${participant.part_last_name}`,
            teamName: team ? team.team_name : 'N/A'
        };
    }

    const totalParticipants = PARTICIPANTS_IN_EVENT.length;

    return {
        participantName: `${participant.part_first_name} ${participant.part_last_name}`,
        teamName: team ? team.team_name : 'N/A',
        diveCode: dive.dive_code,
        platformHeight: dive.dive_height,
        degreeOfDifficulty: dive.dive_difficulty,
        participantCount: `${currentDiveState.participantIndex + 1}/${totalParticipants}`,
        round: `${currentDiveState.diveNumber}/${TOTAL_ROUNDS}`,
        isEndOfCompetition: false,
    };
}

export function acceptScoresAndUpdateStandings(submittedScores, diveDetails) {
    if (diveDetails.isEndOfCompetition || !diveDetails.degreeOfDifficulty) {
        return false;
    }

    const partId = PARTICIPANTS_IN_EVENT[ currentDiveState.participantIndex ];

    // Simple MOCK SCORING LOGIC: Sum of all scores * DD
    const rawScoreSum = submittedScores.reduce((sum, s) => sum + s.score, 0);
    const diveScore = rawScoreSum * diveDetails.degreeOfDifficulty;

    // Update participant's total score
    MOCK_PARTICIPANTS[ partId ].totalScore = (MOCK_PARTICIPANTS[ partId ].totalScore || 0) + diveScore;

    return true;
}

export function advanceDiveState() {
    let nextIndex = currentDiveState.participantIndex + 1;
    let nextDiveNumber = currentDiveState.diveNumber;

    if (nextIndex >= PARTICIPANTS_IN_EVENT.length) {
        // End of the participant list, advance to the next dive number
        nextIndex = 0;
        nextDiveNumber++;
    }

    if (nextDiveNumber > TOTAL_ROUNDS) {
        // End of competition
        currentDiveState.participantIndex = -1;
        currentDiveState.diveNumber = TOTAL_ROUNDS + 1;
    } else {
        currentDiveState.participantIndex = nextIndex;
        currentDiveState.diveNumber = nextDiveNumber;
    }
}

export function getRankedStandings() {
    const standings = Object.values(MOCK_PARTICIPANTS).map(data => {
        const team = MOCK_TEAMS[ data.part_team_id ];
        return {
            id: data.part_id,
            name: `${data.part_first_name} ${data.part_last_name}`,
            team: team ? team.team_name : 'N/A',
            totalScore: data.totalScore,
        };
    }).filter(diver => PARTICIPANTS_IN_EVENT.includes(diver.id));

    // Rank: Highest score stays on top
    standings.sort((a, b) => b.totalScore - a.totalScore);

    // Assign rank based on sorted index
    standings.forEach((diver, index) => {
        diver.rank = index + 1;
    });

    return standings;
}

export function resetCurrentScores() {
    scores.length = 0; // Clear the array
}


export async function getJudgeDataBySeatAndEvent(seatNumber, eventid) {
    const sqlQuery = `SELECT j.judge_id , j.judge_first_name, j.judge_last_name, s.seat_no FROM seats s JOIN judges j ON s.judge_id = j.judge_id WHERE s.seat_no = $1 AND s.event_id = $2;`;

    const res = await db.query(sqlQuery, [ seatNumber, eventid ]);

    // Check if a judge was found
    if (res.rows.length > 0) {

        const judge = res.rows[ 0 ];

        const fullName = `${judge.judge_first_name || ''} ${judge.judge_last_name || ''}`.trim();

        let judgeObj = { id: judge.judge_id, name: fullName, seatNumber: judge.seat_no };
        return judgeObj;
    }
    return null;
}


export const scoringOptions = [ 0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0 ];