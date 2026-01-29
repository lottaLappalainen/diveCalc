const API_URL = 'http://localhost:3000/api';

async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            // Read response text for better error message if available
            const errorText = await response.text();
            console.error(`Fetch failed for ${url}. Status: ${response.status}`, errorText);
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Fetch Error:', error);
        // Using a custom message box instead of alert()
        document.getElementById('registrationMessage').textContent = 'Error: Could not connect to API server on port 1000.';
        return [];
    }
}

function populateSelect(selectElement, items, defaultText) {
    selectElement.innerHTML = `<option value="">${defaultText}</option>`;
    selectElement.disabled = false;
    items.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.name;
        selectElement.appendChild(option);
    });
}

// Loads the list of competitions into the dropdown.

async function loadCompetitions() {
    const competitionSelect = document.getElementById('competitionId');
    const eventSelect = document.getElementById('eventId');

    competitionSelect.innerHTML = `<option value="">-- Loading Competitions --</option>`;
    competitionSelect.disabled = true;
    eventSelect.innerHTML = `<option value="">-- Select Event --</option>`;
    eventSelect.disabled = true;

    const competitions_url = `${API_URL}/competitions`
    const competitions = await fetchData(competitions_url);


    const { data } = competitions;

    if (data.length > 0) {
        populateSelect(competitionSelect, data, '-- Select Competition --');
    } else {
        competitionSelect.innerHTML = '<option value="">-- No Competitions Found --</option>';
    }
}

// Loads the events for the selected competition.

async function loadEvents() {
    const competitionSelect = document.getElementById('competitionId');
    const eventSelect = document.getElementById('eventId');
    const competitionId = competitionSelect.value;

    eventSelect.innerHTML = '<option value="">-- Select Event --</option>';
    eventSelect.disabled = true;

    if (competitionId) {
        eventSelect.innerHTML = '<option value="">-- Loading Events --</option>';

        const eventUrl = `${API_URL}/events?competitionId=${competitionId}`;
        const eventObj = await fetchData(eventUrl);

        const { events } = eventObj;

        if (events.length > 0) {

            eventSelect.innerHTML = `<option value="">-- Select Event --</option>`;
            eventSelect.disabled = false;

            events.forEach(e => {
                const option = document.createElement('option');
                option.value = e.competitionId;
                option.textContent = e.eventName;
                eventSelect.appendChild(option);
            });

            //populateSelect(eventSelect, events, '-- Select Event --');
        } else {
            eventSelect.innerHTML = '<option value="">-- No Events Found --</option>';
        }
    }
}

async function handleFormSubmit(formId, messageElementId) {
    const form = document.getElementById(formId);
    const messageEl = document.getElementById(messageElementId);

    if (!form || !messageEl) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        messageEl.textContent = 'Processing...';

        const formData = new URLSearchParams(new FormData(form));

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                messageEl.textContent = 'Success: ' + result.message;
                form.reset();
                await loadCompetitions();
            } else {
                messageEl.textContent = 'Error: ' + (result.message || 'Server error occurred.');
            }
        } catch (error) {
            console.error('Submission Error:', error);
            messageEl.textContent = 'Network error. Check console for details. Ensure the Express server is running.';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    loadCompetitions();
    handleFormSubmit('singleRegistrationForm', 'registrationMessage');

    const competitionSelect = document.getElementById('competitionId');
    if (competitionSelect) {
        competitionSelect.addEventListener('change', loadEvents);
    }
});