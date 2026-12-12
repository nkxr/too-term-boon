import { DEFAULT_FAITH_STATE, DEFAULT_SETTINGS } from '../shared/defaults';
import { SETTINGS_KEY, STATE_KEY } from '../shared/storage';
import { FaithState } from '../shared/types';

let mutationQueue: Promise<unknown> = Promise.resolve();

function enqueueMutation(mutator: (prev: FaithState) => FaithState): Promise<FaithState> {
  const job = mutationQueue.then(async () => {
    const res = await chrome.storage.local.get([STATE_KEY]);
    const prev: FaithState = {
      ...DEFAULT_FAITH_STATE,
      ...(res[STATE_KEY] || {})
    };
    const next = mutator(prev);
    await chrome.storage.local.set({ [STATE_KEY]: next });
    return next;
  });
  mutationQueue = job.catch(() => {});
  return job;
}

chrome.runtime.onInstalled.addListener(async (details) => {
  const existing = await chrome.storage.local.get([STATE_KEY, SETTINGS_KEY]);
  if (!existing[SETTINGS_KEY]) {
    await chrome.storage.local.set({
      [SETTINGS_KEY]: {
        ...DEFAULT_SETTINGS,
        economy: {
          ...DEFAULT_SETTINGS.economy
        }
      }
    });
  }
  if (!existing[STATE_KEY]) {
    await chrome.storage.local.set({
      [STATE_KEY]: {
        ...DEFAULT_FAITH_STATE,
        faith: DEFAULT_SETTINGS.economy.initialFaith
      }
    });
  }

  if (details.reason === 'install') {
    await chrome.tabs.create({
      url: chrome.runtime.getURL('src/setup/setup.html')
    });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') return false;

  if (message.type === 'TERMBOON_PATCH_STATE') {
    enqueueMutation((prev) => ({
      ...prev,
      ...(message.patch || {})
    }))
      .then((state) => sendResponse({ ok: true, state }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  if (message.type === 'TERMBOON_ADJUST_FAITH') {
    const delta = Number(message.delta) || 0;
    const extraPatch = (message.extraPatch || {}) as Partial<FaithState>;
    enqueueMutation((prev) => {
      const nextFaith = Math.max(0, Math.round((prev.faith + delta) * 100) / 100);
      return {
        ...prev,
        ...extraPatch,
        faith: nextFaith
      };
    })
      .then((state) => sendResponse({ ok: true, state }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  if (message.type === 'TERMBOON_OPEN_SIDE_PANEL') {
    const openPanel = async () => {
      if (sender.tab?.id) {
        await chrome.sidePanel.open({ tabId: sender.tab.id });
      } else if (message.windowId) {
        await chrome.sidePanel.open({ windowId: message.windowId });
      } else {
        const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (activeTab?.id) {
          await chrome.sidePanel.open({ tabId: activeTab.id });
        }
      }
    };
    openPanel()
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  if (message.type === 'TERMBOON_OPEN_SETUP') {
    chrome.tabs
      .create({ url: chrome.runtime.getURL('src/setup/setup.html') })
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  if (message.type === 'TERMBOON_OPEN_OPTIONS') {
    chrome.runtime
      .openOptionsPage()
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  return false;
});
