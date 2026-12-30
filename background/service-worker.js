const DEFAULT_SHIELDS = {
  ads_ruleset: true,
  trackers_ruleset: true,
  safesearch_ruleset: true,
  security_ruleset: true,
  clean_urls_ruleset: false
};

const VALID_RULESETS = new Set(Object.keys(DEFAULT_SHIELDS));

/**
 * Synchronizes static declarativeNetRequest rulesets with persisted shield settings.
 * @param {Record<string, boolean>} shields
 */
async function syncRulesets(shields) {
  const enableRulesetIds = [];
  const disableRulesetIds = [];

  for (const id of VALID_RULESETS) {
    if (shields[id]) {
      enableRulesetIds.push(id);
    } else {
      disableRulesetIds.push(id);
    }
  }

  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds,
    disableRulesetIds
  });
}

/**
 * Returns the next unused positive integer ID for dynamic rules.
 * @param {chrome.declarativeNetRequest.Rule[]} existingRules
 * @returns {number}
 */
function getNextDynamicRuleId(existingRules) {
  let maxId = 1000;
  for (const rule of existingRules) {
    if (rule.id >= maxId) {
      maxId = rule.id + 1;
    }
  }
  return maxId;
}

/**
 * Toggles an allowAllRequests rule for a given hostname.
 * @param {string} hostname
 * @returns {Promise<{ allowlisted: boolean }>}
 */
async function toggleAllowlist(hostname) {
  const normalized = hostname.trim().toLowerCase();
  if (!normalized) {
    throw new Error('Invalid hostname');
  }

  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  const matchingRule = existingRules.find(
    (rule) =>
      rule.action?.type === 'allowAllRequests' &&
      rule.condition?.requestDomains?.includes(normalized)
  );

  if (matchingRule) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [matchingRule.id]
    });
    await chrome.storage.local.set({ allowlistUpdatedAt: Date.now() });
    return { allowlisted: false };
  }

  const newId = getNextDynamicRuleId(existingRules);
  await chrome.declarativeNetRequest.updateDynamicRules({
    addRules: [
      {
        id: newId,
        priority: 100,
        action: { type: 'allowAllRequests' },
        condition: {
          requestDomains: [normalized],
          resourceTypes: ['main_frame', 'sub_frame']
        }
      }
    ]
  });
  await chrome.storage.local.set({ allowlistUpdatedAt: Date.now() });
  return { allowlisted: true };
}

/**
 * Checks if a hostname currently has an active allowAllRequests dynamic rule.
 * @param {string} hostname
 * @returns {Promise<boolean>}
 */
async function isHostnameAllowlisted(hostname) {
  if (!hostname) return false;
  const normalized = hostname.trim().toLowerCase();
  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  return existingRules.some(
    (rule) =>
      rule.action?.type === 'allowAllRequests' &&
      rule.condition?.requestDomains?.includes(normalized)
  );
}

chrome.runtime.onInstalled.addListener(async () => {
  try {
    const stored = await chrome.storage.local.get('shields');
    const shields = { ...DEFAULT_SHIELDS, ...(stored.shields || {}) };
    await chrome.storage.local.set({ shields });
    await syncRulesets(shields);
  } catch (err) {
    console.error('Failed to initialize SafeGuard shields:', err);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id) {
    return false;
  }

  (async () => {
    try {
      if (message.type === 'GET_STATE') {
        const stored = await chrome.storage.local.get('shields');
        const shields = { ...DEFAULT_SHIELDS, ...(stored.shields || {}) };
        const allowlisted = message.hostname
          ? await isHostnameAllowlisted(message.hostname)
          : false;
        sendResponse({ ok: true, shields, allowlisted });
        return;
      }

      if (message.type === 'TOGGLE_SHIELD') {
        const { rulesetId, enabled } = message;
        if (!VALID_RULESETS.has(rulesetId)) {
          sendResponse({ ok: false, error: 'Unknown ruleset' });
          return;
        }
        const stored = await chrome.storage.local.get('shields');
        const shields = {
          ...DEFAULT_SHIELDS,
          ...(stored.shields || {}),
          [rulesetId]: Boolean(enabled)
        };
        await chrome.storage.local.set({ shields });
        await syncRulesets(shields);
        sendResponse({ ok: true, shields });
        return;
      }

      if (message.type === 'TOGGLE_ALLOWLIST') {
        const result = await toggleAllowlist(message.hostname);
        sendResponse({ ok: true, allowlisted: result.allowlisted });
        return;
      }

      sendResponse({ ok: false, error: 'Unsupported message type' });
    } catch (err) {
      console.error('Service worker message error:', err);
      sendResponse({ ok: false, error: err.message });
    }
  })();

  return true;
});
