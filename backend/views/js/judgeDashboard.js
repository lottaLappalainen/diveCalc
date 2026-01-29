import socket from './socketService.js';

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const judgeId = params.get('id');
    const judgeName = decodeURIComponent(params.get('name'));
    const seatNumber = params.get('seat');

    if (!judgeId || !judgeName || !seatNumber) {
        console.error("Missing judge parameters. Redirecting to login.");
        window.location.href = '/';
        return;
    }

    document.getElementById('judge-header').textContent = `Judge ${judgeName} - Seat ${seatNumber}`;

    const diveDetailsDiv = document.getElementById('dive-details');
    const scoringArea = document.getElementById('scoring-area');
    const scoreButtonsDiv = document.getElementById('score-buttons');
    const confirmScoreBtn = document.getElementById('confirm-score-btn');
    const messageDisplay = document.getElementById('message');

    let selectedScore = null;

    socket.emit('judge:join', { id: Number.parseInt(judgeId), name: judgeName, seatNumber: Number.parseInt(seatNumber) });

    socket.on('dive:details', (details) => {

        if (details && !details.isEndOfCompetition) {
            diveDetailsDiv.innerHTML = `
                <p>Current Participant: <strong>${details.participantCount}</strong></p>
                <p>Participant Name: <strong>${details.participantName}</strong></p>
                <p>Team: <strong>${details.teamName}</strong></p>
                <p>Round: <strong>${details.round}</strong></p>
                <p>Dive Code: <strong>${details.diveCode}</strong></p>
                <p>Platform Height: <strong>${details.platformHeight}m</strong></p>
            `;
            messageDisplay.textContent = 'Waiting for main computer to request scores...';
        } else {
            diveDetailsDiv.innerHTML = '<p>No current dive is set. Competition may have ended.</p>';
            messageDisplay.textContent = 'Awaiting next event.';
        }

        scoringArea.style.display = 'none';
        confirmScoreBtn.style.display = 'none';
        confirmScoreBtn.disabled = true;
        selectedScore = null;
    });

    socket.on('score:request', (options) => {
        scoreButtonsDiv.innerHTML = '';

        options.forEach(score => {
            const btn = document.createElement('button');
            btn.textContent = score.toFixed(1);
            btn.onclick = () => selectScore(score);
            scoreButtonsDiv.appendChild(btn);
        });

        scoringArea.style.display = 'block';
        messageDisplay.textContent = 'Please submit your score!';
    });

    function selectScore(score) {
        selectedScore = score;
        messageDisplay.textContent = `Selected Score: ${score.toFixed(1)}`;

        Array.from(scoreButtonsDiv.children).forEach(btn => {
            btn.style.border = (parseFloat(btn.textContent) === score) ? '2px solid blue' : '1px solid black';
        });

        confirmScoreBtn.style.display = 'block';
        confirmScoreBtn.disabled = false;
    }

    confirmScoreBtn.onclick = () => {
        if (selectedScore !== null) {
            socket.emit('judge:submit_score', {
                judgeId: parseInt(judgeId),
                score: selectedScore
            });

            scoringArea.style.display = 'none';
            messageDisplay.textContent = 'Score submitted. Waiting for next dive...';
            confirmScoreBtn.disabled = true;
        }
    };
});