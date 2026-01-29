import {
    JUDGES_CONNECTED,
    MOCK_EVENT_JUDGES,
    scores
} from './mockDatabase.js';

import {
    acceptScoresAndUpdateStandings,
    advanceDiveState,
    getCurrentDiveDetails,
    getRankedStandings,
    resetCurrentScores,
    scoringOptions
} from './judgePortal.service.js';

function updateLiveStandings(io) {
    const standings = getRankedStandings();
    io.to('liveRoom').emit('live:standings_update', standings);
}

export function initializeSocketIO(io) {
    io.on('connection', (socket) => {

        // --- LIVE SCOREBOARD EVENTS ---
        socket.on('live:join', () => {
            socket.join('liveRoom');
            updateLiveStandings(io);
        });

        // --- JUDGE DASHBOARD EVENTS ---
        socket.on('judge:join', (data) => {
            JUDGES_CONNECTED.set(data.id, { ...data, socketId: socket.id });
            socket.join('judgeRoom');

            const details = getCurrentDiveDetails();
            io.to(socket.id).emit('dive:details', details);
        });

        socket.on('judge:submit_score', (data) => {
            const judgeInfo = JUDGES_CONNECTED.get(data.judgeId);
            const scoreEntry = {
                judgeId: data.judgeId,
                judgeName: judgeInfo.name,
                seatNumber: judgeInfo.seatNumber,
                score: data.score
            };
            scores.push(scoreEntry);

            io.to('controlRoom').emit('score:received', scoreEntry);

            // Check if all assigned judges have submitted scores
            if (scores.length === MOCK_EVENT_JUDGES.length) {
                io.to('controlRoom').emit('all:scores_received');
            }
        });

        // --- CONTROL EVENTS ---
        socket.on('control:join', () => {
            socket.join('controlRoom');
            const details = getCurrentDiveDetails();
            io.to(socket.id).emit('dive:details_control', details);
        });

        socket.on('control:request_score', () => {
            const details = getCurrentDiveDetails();
            if (details.isEndOfCompetition) {
                io.to('controlRoom').emit('control:message', 'Error: Competition has ended.');
                return;
            }

            resetCurrentScores();
            io.to('judgeRoom').emit('score:request', scoringOptions);
            io.to('controlRoom').emit('control:message', 'Scores requested from judges.');
        });

        socket.on('control:accept_score', () => {
            if (scores.length < MOCK_EVENT_JUDGES.length) {
                io.to('controlRoom').emit('control:message', `Error: Waiting for all ${MOCK_EVENT_JUDGES.length} judge scores.`);
                return;
            }

            const details = getCurrentDiveDetails();
            const success = acceptScoresAndUpdateStandings(scores, details);

            if (success) {
                io.to('controlRoom').emit('control:message', `Scores accepted and logged!`);
                updateLiveStandings(io); // Update live scoreboard
                resetCurrentScores();
            } else {
                io.to('controlRoom').emit('control:message', 'Error: Failed to log score.');
            }
        });

        socket.on('control:next_diver', () => {
            advanceDiveState();

            const details = getCurrentDiveDetails();

            if (details.isEndOfCompetition) {
                io.to('controlRoom').emit('control:message', 'Competition has officially ended.');
                io.to('judgeRoom').emit('dive:details', null);
                io.to('controlRoom').emit('dive:details_control', null);
            } else {
                io.to('controlRoom').emit('control:message', `New Diver: ${details.participantName}`);
                io.to('judgeRoom').emit('dive:details', details);
                io.to('controlRoom').emit('dive:details_control', details);
            }
            resetCurrentScores();
        });

        socket.on('disconnect', () => {
            // Future logic to remove judge from JUDGES_CONNECTED
        });
    });
}