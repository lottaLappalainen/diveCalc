// will be removed later. this is implemented in main portal

async function handleFormSubmit(formId, messageElementId) {
    const form = document.getElementById(formId);
    const messageEl = document.getElementById(messageElementId);

    // Check if elements exist before attaching listeners
    if (!form || !messageEl) {
        console.error(`Form or message element not found: ${formId}, ${messageElementId}`);
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        messageEl.textContent = 'Processing...';

        // Form data for import (must be multipart/form-data)
        const formData = new FormData(form);

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                messageEl.textContent = 'Success: ' + result.message;
                form.reset();
            } else {
                messageEl.textContent = 'Error: ' + (result.message || 'Server error occurred.');
            }
        } catch (error) {
            console.error('Submission Error (Network or CORS):', error);
            messageEl.textContent = 'Network error. Check console for details.';
        }
    });
}

handleFormSubmit('ImportForm', 'importMessage');