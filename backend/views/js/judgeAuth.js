const TOTAL_SEATS = 7; // Must match server configuration

document.addEventListener('DOMContentLoaded', () => {
    // Logic for judge.html (Login Page)
    const seatDropdown = document.getElementById('seat');
    if (seatDropdown) {
        // Dynamically populate the seat dropdown
        for (let i = 1; i <= TOTAL_SEATS; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `Seat ${i}`;
            seatDropdown.appendChild(option);
        }
    }

    // Logic for ready.html (Ready Page)
    const readyForm = document.getElementById('ready-form');
    if (readyForm) {
        const params = new URLSearchParams(window.location.search);
        const judgeId = params.get('id');
        const name = decodeURIComponent(params.get('name'));
        const seat = params.get('seat');

        if (judgeId && name && seat) {
            // Populate visible elements
            document.getElementById('welcome-message').textContent = `Welcome ${name}`;
            document.getElementById('seat-number-display').textContent = `Your Seat Number: ${seat}`;

            // Populate hidden form fields for POST submission
            document.getElementById('judge_id_input').value = judgeId;
            document.getElementById('name_input').value = name;
            document.getElementById('seat_input').value = seat;
        } else {
            // Redirect back if data is missing
            document.body.innerHTML = '<h1>Error</h1><p>Missing judge data. <a href="/">Please log in again.</a></p>';
        }
    }
});