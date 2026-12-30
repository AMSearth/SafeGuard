let currentHostname = '';

function setFeedback(text) {
  document.getElementById('feedback').textContent = text;
}

function updateSiteUI(hostname, allowlisted) {
  const hostEl = document.getElementById('site-host');
  const btnEl = document.getElementById('allowlist-btn');
  const pillEl = document.getElementById('status-pill');

  if (!hostname) {
    hostEl.textContent = 'Unavailable on this page';
    btnEl.disabled = true;
    btnEl.textContent = 'Pause on site';
    pillEl.textContent = 'Active';
    pillEl.classList.remove('paused');
    return;
  }

  hostEl.textContent = hostname;
  btnEl.disabled = false;
  btnEl.textContent = allowlisted ? 'Resume on site' : 'Pause on site';
  pillEl.textContent = allowlisted ? 'Paused' : 'Active';
  pillEl.classList.toggle('paused', allowlisted);
}

async function initPopup() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url) {
      const parsed = new URL(tab.url);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        currentHostname = parsed.hostname;
      }
    }

    const response = await chrome.runtime.sendMessage({
      type: 'GET_STATE',
      hostname: currentHostname
    });

    if (!response?.ok) {
      setFeedback(response?.error || 'Failed to load state');
      return;
    }

    for (const input of document.querySelectorAll('input[data-ruleset]')) {
      const id = input.dataset.ruleset;
      input.checked = Boolean(response.shields[id]);
    }

    updateSiteUI(currentHostname, response.allowlisted);
  } catch (err) {
    console.error('Popup init failed:', err);
    setFeedback('Could not load extension state.');
  }
}

for (const input of document.querySelectorAll('input[data-ruleset]')) {
  input.addEventListener('change', async (event) => {
    const checkbox = event.currentTarget;
    const rulesetId = checkbox.dataset.ruleset;
    const enabled = checkbox.checked;

    try {
      if (rulesetId === 'clean_urls_ruleset' && enabled) {
        const granted = await chrome.permissions.request({
          origins: ['<all_urls>']
        });
        if (!granted) {
          checkbox.checked = false;
          setFeedback('Site access permission is required for Clean URLs.');
          return;
        }
      }

      const response = await chrome.runtime.sendMessage({
        type: 'TOGGLE_SHIELD',
        rulesetId,
        enabled
      });

      if (!response?.ok) {
        checkbox.checked = !enabled;
        setFeedback(response?.error || 'Failed to update shield.');
      } else {
        setFeedback('');
      }
    } catch (err) {
      console.error('Toggle failed:', err);
      checkbox.checked = !enabled;
      setFeedback('Error updating shield.');
    }
  });
}

document.getElementById('allowlist-btn').addEventListener('click', async () => {
  if (!currentHostname) return;
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'TOGGLE_ALLOWLIST',
      hostname: currentHostname
    });

    if (response?.ok) {
      updateSiteUI(currentHostname, response.allowlisted);
      setFeedback(
        response.allowlisted
          ? `Paused on ${currentHostname}`
          : `Resumed on ${currentHostname}`
      );
    } else {
      setFeedback(response?.error || 'Failed to update allowlist.');
    }
  } catch (err) {
    console.error('Allowlist toggle failed:', err);
    setFeedback('Error updating site status.');
  }
});

initPopup();
