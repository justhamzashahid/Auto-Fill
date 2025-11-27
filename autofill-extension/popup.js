document.addEventListener('DOMContentLoaded', function() {
  const autofillBtn = document.getElementById('autofillBtn');
  const statusDiv = document.getElementById('status');

  autofillBtn.addEventListener('click', async function() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url.includes('ptc.eightfold.ai/careers/apply')) {
        statusDiv.className = 'status error';
        statusDiv.textContent = 'Please navigate to a PTC job application page first';
        return;
      }

      autofillBtn.disabled = true;
      statusDiv.className = 'status ready';
      statusDiv.textContent = 'Autofilling form...';

      chrome.tabs.sendMessage(tab.id, { action: 'startAutofill' }, function(response) {
        if (chrome.runtime.lastError) {
          statusDiv.className = 'status error';
          statusDiv.textContent = 'Error: Please refresh the page and try again';
          autofillBtn.disabled = false;
          return;
        }

        if (response && response.success) {
          statusDiv.className = 'status ready';
          statusDiv.textContent = 'Autofill completed successfully!';
        } else {
          statusDiv.className = 'status error';
          statusDiv.textContent = response?.message || 'Autofill failed';
        }
        
        setTimeout(() => {
          autofillBtn.disabled = false;
        }, 2000);
      });

    } catch (error) {
      statusDiv.className = 'status error';
      statusDiv.textContent = 'An error occurred';
      autofillBtn.disabled = false;
    }
  });
});