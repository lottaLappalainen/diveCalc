// src/mockDatabase.js

const TOTAL_SEATS = 7;
const TOTAL_ROUNDS = 4;
const COMPETITION_ID = 1;
const EVENT_ID = 101;

// --- MOCK DATABASE TABLES ---

const MOCK_TEAMS = {
    1: { team_id: 1, team_name: 'Blue Wave', team_shortname: 'BW' },
    2: { team_id: 2, team_name: 'Green Splash', team_shortname: 'GS' },
};


// Participants start with a mock totalScore and are linked to a team
const MOCK_PARTICIPANTS = {
    10: { part_id: 10, competition_id: COMPETITION_ID, part_first_name: 'Diver', part_last_name: 'Dynamo', part_team_id: 1, totalScore: 150.50 },
    20: { part_id: 20, competition_id: COMPETITION_ID, part_first_name: 'Aqua', part_last_name: 'Ace', part_team_id: 2, totalScore: 180.25 },
};

const PARTICIPANTS_IN_EVENT = [ 10, 20 ]; // The order of diving

// Mock Dives (linked by participant_id and dive_number)
const MOCK_DIVES = [
    { dive_id: 1, event_id: EVENT_ID, participant_id: 10, dive_number: 1, dive_code: '107C', dive_height: 10.0, dive_difficulty: 3.2, dive_description: 'Forward 3 1/2 Somersaults Pike' },
    { dive_id: 2, event_id: EVENT_ID, participant_id: 10, dive_number: 2, dive_code: '5253B', dive_height: 5.0, dive_difficulty: 3.4, dive_description: 'Back 2 1/2 Somersaults 1 1/2 Twists Free' },
    { dive_id: 3, event_id: EVENT_ID, participant_id: 20, dive_number: 1, dive_code: '205B', dive_height: 3.0, dive_difficulty: 2.8, dive_description: 'Back 2 1/2 Somersaults Pike' },
    { dive_id: 4, event_id: EVENT_ID, participant_id: 20, dive_number: 2, dive_code: '307C', dive_height: 7.5, dive_difficulty: 3.6, dive_description: 'Reverse 3 1/2 Somersaults Pike' },
];

const MOCK_JUDGES = {
    101: { judge_id: 101, judge_first_name: 'Alice', judge_last_name: 'Smith' },
    102: { judge_id: 102, judge_first_name: 'Bob', judge_last_name: 'Johnson' },
    103: { judge_id: 103, judge_first_name: 'Charlie', judge_last_name: 'Brown' },
};

// MOCK event_judges table defines who is sitting where for the current event
const MOCK_EVENT_JUDGES = [
    { event_judge_id: 1, event_id: EVENT_ID, judge_id: 101, seat_number: 1, role: 'Judge' },
    { event_judge_id: 2, event_id: EVENT_ID, judge_id: 102, seat_number: 2, role: 'Judge' },
    { event_judge_id: 3, event_id: EVENT_ID, judge_id: 103, seat_number: 3, role: 'Judge' },
];

// --- APPLICATION STATE (Mutable) ---
const JUDGES_CONNECTED = new Map();

let currentDiveState = {
    participantIndex: 0, // Index into PARTICIPANTS_IN_EVENT array
    diveNumber: 1,       // 1/4, 2/4, etc.
};
let scores = [];
const scoringOptions = [ 0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0 ];


export {
    currentDiveState, EVENT_ID, JUDGES_CONNECTED, MOCK_DIVES, MOCK_EVENT_JUDGES, MOCK_JUDGES, MOCK_PARTICIPANTS, MOCK_TEAMS, PARTICIPANTS_IN_EVENT, scores,
    scoringOptions, TOTAL_ROUNDS, TOTAL_SEATS
};
