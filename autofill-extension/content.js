let testData = null;

async function loadTestData() {
  if (testData) return testData;
  
  try {
    const response = await fetch(chrome.runtime.getURL('test-data.json'));
    testData = await response.json();
    return testData;
  } catch (error) {
    console.error('Failed to load test data:', error);
    return null;
  }
}

function fillInputField(selector, value) {
  const field = document.querySelector(selector);
  if (field && value) {
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  return false;
}

function fillInputByLabel(labelText, value) {
  const labels = Array.from(document.querySelectorAll('label'));
  const label = labels.find(l => l.textContent.trim().toLowerCase().includes(labelText.toLowerCase()));
  
  if (label) {
    const input = label.querySelector('input') || 
                  document.querySelector(`input[id="${label.getAttribute('for')}"]`) ||
                  label.parentElement.querySelector('input');
    
    if (input && value) {
      if (input.value && input.value.trim() !== '') {
        return true;
      }
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
  }
  return false;
}

async function fillSelectByLabel(labelText, value) {
  const labels = Array.from(document.querySelectorAll('label'));
  const label = labels.find(l => l.textContent.trim().toLowerCase().includes(labelText.toLowerCase()));
  
  if (!label) return false;
  
  let combobox = null;
  const forAttr = label.getAttribute('for');
  
  if (forAttr) {
    const targetElement = document.getElementById(forAttr);
    if (targetElement) {
      combobox = targetElement.querySelector('input[role="combobox"]') || 
                 (targetElement.getAttribute('role') === 'combobox' ? targetElement : null);
    }
  }
  
  if (!combobox) {
    combobox = label.querySelector('input[role="combobox"]') || 
               label.parentElement.querySelector('input[role="combobox"]');
  }
  
  if (!combobox) return false;
  
  if (combobox.value && combobox.value.trim() !== '' && combobox.value.trim().toLowerCase() !== 'select') {
    return true;
  }
  
  combobox.click();
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const optionButtons = Array.from(document.querySelectorAll('button[role="option"]'));
  
  if (optionButtons.length === 0) return false;
  
  let matchingOption = optionButtons.find(btn => btn.textContent.trim() === value);
  
  if (!matchingOption) {
    matchingOption = optionButtons.find(btn => btn.textContent.trim().toLowerCase() === value.toLowerCase());
  }
  
  if (!matchingOption) {
    matchingOption = optionButtons.find(btn => {
      const btnText = btn.textContent.trim();
      return btnText.toLowerCase().includes(value.toLowerCase()) ||
             value.toLowerCase().includes(btnText.toLowerCase());
    });
  }
  
  if (matchingOption) {
    matchingOption.click();
    await new Promise(resolve => setTimeout(resolve, 300));
    return true;
  }
  
  return false;
}

function fillRadioByLabel(labelText, value) {
  const labels = Array.from(document.querySelectorAll('label'));
  
  for (const label of labels) {
    if (label.textContent.trim().toLowerCase().includes(value.toLowerCase())) {
      const radio = label.querySelector('input[type="radio"]') ||
                    document.querySelector(`input[type="radio"][id="${label.getAttribute('for')}"]`);
      
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
        radio.dispatchEvent(new Event('click', { bubbles: true }));
        return true;
      }
    }
  }
  return false;
}

function fillCheckboxByLabel(labelText, checked) {
  const labels = Array.from(document.querySelectorAll('label'));
  const label = labels.find(l => l.textContent.trim().toLowerCase().includes(labelText.toLowerCase()));
  
  if (label) {
    const checkbox = label.querySelector('input[type="checkbox"]') ||
                     document.querySelector(`input[type="checkbox"][id="${label.getAttribute('for')}"]`);
    
    if (checkbox) {
      checkbox.checked = checked;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      checkbox.dispatchEvent(new Event('click', { bubbles: true }));
      return true;
    }
  }
  return false;
}

function clickNextButton() {
  const buttonSelectors = [
    'button[type="button"]',
    'button[type="submit"]',
    'button'
  ];
  
  for (const selector of buttonSelectors) {
    const buttons = Array.from(document.querySelectorAll(selector));
    const nextButton = buttons.find(btn => {
      const text = btn.textContent.toLowerCase().trim();
      const ariaLabel = (btn.getAttribute('aria-label') || '').toLowerCase();
      return text === 'next' || 
             text.includes('next') || 
             text === 'continue' ||
             text.includes('continue') ||
             ariaLabel.includes('next') ||
             ariaLabel.includes('continue');
    });
    
    if (nextButton && nextButton.offsetParent !== null) {
      nextButton.click();
      return true;
    }
  }
  
  return false;
}

async function fillCurrentStep() {
  const data = await loadTestData();
  if (!data) return false;
  
  let filled = false;

  if (fillInputByLabel('first name', data.firstName)) filled = true;
  if (fillInputByLabel('last name', data.lastName)) filled = true;
  if (fillInputByLabel('email', data.email)) filled = true;
  
  const phoneInput = document.querySelector('input[placeholder*="Select country"]') || 
                     document.querySelector('input[placeholder*="country code"]');
  if (phoneInput && phoneInput.getAttribute('role') === 'combobox') {
    if (!phoneInput.value || phoneInput.value.trim() === '' || phoneInput.value.trim().toLowerCase() === 'select country code') {
      phoneInput.click();
      await new Promise(resolve => setTimeout(resolve, 500));
      const optionButtons = Array.from(document.querySelectorAll('button[role="option"]'));
      
      let usOption = optionButtons.find(btn => {
        const text = btn.textContent.trim();
        return text === 'US (+1) United States of America' || 
               text === 'US (+1)' || 
               text === 'United States (+1)';
      });
      
      if (!usOption) {
        usOption = optionButtons.find(btn => {
          const text = btn.textContent.trim().toLowerCase();
          return (text.startsWith('us (+1)') && text.includes('america')) ||
                 text.startsWith('united states (+1)');
        });
      }
      
      if (!usOption) {
        usOption = optionButtons.find(btn => {
          const text = btn.textContent.trim();
          return text.includes('US (+1)') && 
                 text.includes('America') && 
                 !text.includes('Minor Outlying');
        });
      }
      
      if (usOption) {
        usOption.click();
        await new Promise(resolve => setTimeout(resolve, 300));
        filled = true;
      }
    }
  }
  
  if (fillInputByLabel('phone number', data.phoneNumber)) filled = true;
  
  if (await fillSelectByLabel('how did you', data.howDidYouHear)) filled = true;
  if (fillInputByLabel('full name', data.fullName)) filled = true;
  if (await fillSelectByLabel('disability', data.disabilityStatus)) filled = true;
  if (await fillSelectByLabel('VEVRAA', data.veteranStatus)) filled = true;
  if (await fillSelectByLabel('relocat', data.willingToRelocate)) filled = true;
  
  if (fillInputByLabel('street', data.currentAddress.street)) filled = true;
  if (fillInputByLabel('city', data.currentAddress.city)) filled = true;
  if (await fillSelectByLabel('state', data.currentAddress.state)) filled = true;
  if (fillInputByLabel('postal', data.currentAddress.zipCode)) filled = true;
  if (await fillSelectByLabel('country', data.currentAddress.country)) filled = true;
  
  if (fillInputByLabel('salary', data.desiredSalary)) filled = true;
  if (await fillSelectByLabel('work on-site', data.remoteWorkPreference)) filled = true;
  if (await fillSelectByLabel('legally permitted', data.authorizedToWork)) filled = true;
  if (await fillSelectByLabel('sponsorship', data.requireSponsorship)) filled = true;

  return filled;
}

async function autofillForm() {
  console.log('Autofill started');
  let stepCount = 0;
  const maxSteps = 15;

  while (stepCount < maxSteps) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const filled = await fillCurrentStep();
    
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const hasNext = clickNextButton();
    
    if (!hasNext && stepCount > 0) {
      console.log('Autofill completed');
      break;
    }
    
    stepCount++;
  }
  
  console.log(`Processed ${stepCount} steps`);
  return stepCount;
}

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'startAutofill') {
    autofillForm().then(steps => {
      sendResponse({ success: true, message: `Completed ${steps} steps` });
    }).catch(error => {
      sendResponse({ success: false, message: error.message });
    });
    return true;
  }
});