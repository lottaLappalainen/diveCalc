import socket from './socketService.js';

document.addEventListener('DOMContentLoaded', () => {
    const requestBtn = document.getElementById('request-score-btn');
    const acceptBtn = document.getElementById('accept-score-btn');
    const nextBtn = document.getElementById('next-diver-btn');
    const messageDisplay = document.getElementById('message');
    const scoresDisplay = document.getElementById('scores-display');
    const controlDetailsDiv = document.getElementById('dive-details-control');

    let receivedScores = [];


    function renderScoresTable() {
        if (receivedScores.length === 0) {
            scoresDisplay.innerHTML = '<p class="text-gray-500">No scores submitted yet for the current dive.</p>';
            return;
        }

        receivedScores.sort((a, b) => a.seatNumber - b.seatNumber);

        let headerHtml = '<tr>';
        let scoresRowHtml = '<tr>';

        receivedScores.forEach((s) => {

            headerHtml += `<th class="p-3 text-center bg-gray-600 text-white font-medium border-r border-gray-700">Seat ${s.seatNumber}</th>`;

            scoresRowHtml += `<td class="p-3 text-center text-2xl font-extrabold text-blue-700 border-r border-gray-300">${s.score.toFixed(1)}</td>`;
        });

        headerHtml += '</tr>';
        scoresRowHtml += '</tr>';

        scoresDisplay.innerHTML = `
            <table class="w-full border-collapse border border-gray-400 rounded-lg overflow-hidden">
                <thead class="bg-gray-200">${headerHtml}</thead>
                <tbody>${scoresRowHtml}</tbody>
            </table>
        `;
    }

    // --- SOCKET.IO CONNECTION & SETUP ---
    socket.emit('control:join');
    messageDisplay.textContent = 'System Status: Connected.';

    // 2. Receive and display current dive details (sent on join and next diver)
    socket.on('dive:details_control', (details) => {
        if (details && !details.isEndOfCompetition) {

            controlDetailsDiv.innerHTML = `
                <p><strong>Current Diver (Rank ${details.participantCount.split('/')[ 0 ]}):</strong> ${details.participantName}</p>
                <p><strong>Team:</strong> ${details.teamName}</p>
                <p><strong>Dive Code & DD:</strong> ${details.diveCode} (DD: ${details.degreeOfDifficulty})</p>
                <p><strong>Round:</strong> ${details.round}</p>
            `;

            messageDisplay.textContent = `System Status: Ready to score ${details.participantName}.`;

        } else {
            controlDetailsDiv.innerHTML = '<p class="text-gray-500">Competition concluded or no active dive. Click "Next Diver" to start.</p>';
            messageDisplay.textContent = 'System Status: Waiting for Next Diver.';
        }

        scoresDisplay.innerHTML = '<p class="text-gray-500">No scores submitted yet for the current dive.</p>';
        acceptBtn.disabled = true;
        receivedScores = [];
    });

    requestBtn.onclick = () => {
        receivedScores = [];
        scoresDisplay.innerHTML = '<p class="text-yellow-600">Waiting for scores from judges...</p>';
        acceptBtn.disabled = true;
        socket.emit('control:request_score');
    };

    acceptBtn.onclick = () => {
        if (receivedScores.length > 0) {
            socket.emit('control:accept_score');
            acceptBtn.disabled = true;
            scoresDisplay.innerHTML = '<p class="text-green-600 font-bold">Scores accepted. Click Next Diver.</p>';
            receivedScores = [];
        }
    };

    nextBtn.onclick = () => {
        socket.emit('control:next_diver');
        acceptBtn.disabled = true;
        receivedScores = [];
    };

    // 4. Score Updates
    socket.on('score:received', (scoreEntry) => {
        // Find the index to place the new score based on judgeId
        const existingIndex = receivedScores.findIndex(s => s.judgeId === scoreEntry.judgeId);

        if (existingIndex > -1) {
            receivedScores[ existingIndex ] = scoreEntry; // Update existing score
        } else {
            receivedScores.push(scoreEntry);
        }

        renderScoresTable();

        // Only enable accept if we've received all expected mock judge scores (3 in this case)
        if (receivedScores.length === 1) { // Hardcoded based on MOCK_EVENT_JUDGES size in mockDatabase.js
            acceptBtn.disabled = false;
        }
    });

    socket.on('all:scores_received', () => {
        messageDisplay.textContent = 'All judges have submitted scores! Ready to accept.';
    });

    socket.on('control:message', (msg) => {
        messageDisplay.textContent = `System Status: ${msg}`;
    });
});