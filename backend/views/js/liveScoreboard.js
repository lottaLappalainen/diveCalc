import socket from './socketService.js';

document.addEventListener('DOMContentLoaded', () => {
    const scoresBody = document.getElementById('scores-body');

    // 1. Join the live room
    socket.emit('live:join');

    // 2. Receive and render updated standings
    socket.on('live:standings_update', (standings) => {
        scoresBody.innerHTML = ''; // Clear existing rows

        if (standings.length === 0) {
            scoresBody.innerHTML = '<tr><td colspan="4">No participants registered.</td></tr>';
            return;
        }

        standings.forEach((diver) => {
            const row = scoresBody.insertRow();

            // Add medal class for top 3
            if (diver.rank <= 3) {
                row.classList.add(`rank-${diver.rank}`);
            }

            row.insertCell().textContent = diver.rank;
            row.insertCell().textContent = diver.name;
            row.insertCell().textContent = diver.team;
            // Format score to two decimal places
            row.insertCell().textContent = diver.totalScore.toFixed(2);
        });
    });

    // Basic error or connection feedback
    socket.on('connect_error', () => {
        scoresBody.innerHTML = '<tr><td colspan="4">Connection Error. Please refresh.</td></tr>';
    });
});