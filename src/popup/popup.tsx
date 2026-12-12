import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import '../shared/fonts.css';
import '../shared/theme.css';
import './popup.css';
import { DEFAULT_FAITH_STATE, DEFAULT_SETTINGS, SECT_META } from '../shared/defaults';
import { matchCharacterDialogue } from '../shared/dialogueMatcher';
import { Icon, SECT_ICON } from '../shared/icons';
import { playDivineSuccess, playKioskCoin } from '../shared/soundSynth';
import {
  adjustFaith,
  patchHardware,
  patchSettings,
  patchState,
  patchUi,
  resetDemoState,
  subscribeStore,
  triggerBanner
} from '../shared/storage';
import { FaithState, SectType, SettingsConfig } from '../shared/types';

const AI_SITES = [
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com/', match: /(^|\.)chatgpt\.com$/ },
  { id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com/app', match: /^gemini\.google\.com$/ },
  { id: 'claude', label: 'Claude', url: 'https://claude.ai/new', match: /(^|\.)claude\.ai$/ }
];

type TabInfo = { id: number | null; site: string | null; connected: boolean };
type View = 'main' | 'demo';

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      class="tb-toggle"
      onClick={() => onChange(!on)}
    />
  );
}

function PopupApp() {
  const [state, setState] = useState<FaithState>(DEFAULT_FAITH_STATE);
  const [settings, setSettings] = useState<SettingsConfig>(DEFAULT_SETTINGS);
  const [tab, setTab] = useState<TabInfo>({ id: null, site: null, connected: false });
  const [view, setView] = useState<View>('main');
  const [toast, setToast] = useState('');
  const [shortcut, setShortcut] = useState('');

  useEffect(() => {
    chrome.tabs
      .query({ active: true, currentWindow: true })
      .then(async ([t]) => {
        if (!t?.id) return;
        let site: string | null = null;
        try {
          const host = t.url ? new URL(t.url).hostname : '';
          site = AI_SITES.find((s) => s.match.test(host))?.label || null;
        } catch {
          site = null;
        }
        let connected = false;
        if (site) {
          try {
            const res = await chrome.tabs.sendMessage(t.id, { type: 'TERMBOON_PING' });
            connected = Boolean(res?.ok);
          } catch {
            connected = false;
          }
        }
        setTab({ id: t.id, site, connected });
      })
      .catch(() => {});

    chrome.commands
      ?.getAll()
      .then((cmds) => {
        const c = cmds.find((x) => x.name === '_execute_action');
        if (c?.shortcut) setShortcut(c.shortcut);
      })
      .catch(() => {});

    return subscribeStore((snap) => {
      setState(snap.state);
      setSettings(snap.settings);
    });
  }, []);

  const sound = settings.hardware.soundEnabled;
  const meta = state.sect ? SECT_META[state.sect] : null;
  const faith = Math.max(0, Math.ceil(state.faith));
  const systemOn = !settings.emergencyBypass;
  const trialPending = state.demoLockPrompt2 && state.promptCount <= 1 && !state.prompt2TrialCleared;
  const camReady = settings.hardware.setupCompleted && settings.hardware.enableCamera;

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2200);
  };

  const sendToTab = async (type: string) => {
    if (!tab.id || !tab.connected) return false;
    try {
      await chrome.tabs.sendMessage(tab.id, { type });
      return true;
    } catch {
      return false;
    }
  };

  const openKiosk = async () => {
    playKioskCoin(sound);
    if (await sendToTab('TERMBOON_OPEN_KIOSK')) window.close();
    else flash('เปิดได้เฉพาะในแท็บ ChatGPT, Gemini หรือ Claude');
  };

  const chooseSect = async (sect: SectType) => {
    await patchState({ sect });
    playKioskCoin(sound);
    flash(`เปลี่ยนเป็น${SECT_META[sect].name}แล้ว`);
  };

  const resetDemo = async () => {
    await resetDemoState(null);
    playDivineSuccess(sound);
    flash('เริ่มรอบเดโม่ใหม่แล้ว ข้อความที่ 2 จะติดด่านพิเศษ');
  };

  const simulateSin = async () => {
    const sect = state.sect || 'buddhism';
    const count = settings.economy.sinClickTargetCount;
    await patchState({
      sinRemaining: count,
      sinTotal: count,
      sinTriggerId: Date.now(),
      lastSinWordFound: 'ทดสอบจากหน้าเดโม่'
    });
    await triggerBanner(matchCharacterDialogue('', sect, 'onSin', settings), 'onSin', sect);
    window.close();
  };

  const openSidePanel = async () => {
    try {
      if (tab.id) {
        await chrome.sidePanel.open({ tabId: tab.id });
        await patchHardware({ useSidePanelForCamera: true });
        window.close();
      }
    } catch {
      flash('เปิดแถบข้างในแท็บนี้ไม่ได้');
    }
  };

  let statusText = 'พร้อมรับคำขอ';
  if (!systemOn) statusText = 'พักระบบอยู่ เว็บ AI ใช้ได้ปกติ';
  else if (!state.sect) statusText = 'ยังไม่ได้เลือกสาย';
  else if (state.sinRemaining > 0) statusText = `ติดบาป ต้องไถ่อีก ${state.sinRemaining} ครั้ง`;
  else if (state.prompt2TrialActive) statusText = 'กำลังทำด่านพิเศษ';
  else if (state.kioskLocked || faith <= 0) statusText = 'ยอดหมด แชทถูกล็อก';
  else if (state.aiIsStreaming) statusText = `AI กำลังตอบ -${settings.economy.drainPerSecond}/วิ`;

  return (
    <div class={`pp ${state.sect ? `tb-sect-${state.sect}` : ''} ${systemOn ? '' : 'is-off'}`}>
      <header class="tb-casing pp-head">
        <div class="tb-brand">
          <span class="tb-brand-mark">
            <Icon name="kiosk" size={17} />
          </span>
          <div>
            <div>ตู้เติมบุญ AI</div>
            <div class="tb-brand-sub">
              {tab.site
                ? tab.connected
                  ? `เชื่อมกับ ${tab.site} แล้ว`
                  : `${tab.site}: รีเฟรชหน้าเว็บ 1 ครั้ง`
                : 'แท็บนี้ไม่ใช่เว็บ AI'}
            </div>
          </div>
        </div>
        <label
          class="pp-power"
          title={`${systemOn ? 'กดเพื่อพักระบบ' : 'กดเพื่อเปิดระบบ'}${shortcut ? ` (เปิดหน้าต่างนี้ด้วย ${shortcut})` : ''}`}
        >
          <span>{systemOn ? 'เปิด' : 'พัก'}</span>
          <Toggle
            on={systemOn}
            label="เปิดปิดระบบตู้บุญ"
            onChange={(v) => {
              patchSettings({ emergencyBypass: !v });
              // เปิดระบบใหม่ ให้ป้ายกลับไปมุมขวาล่างเสมอ เผื่อเคยลากหลุดจอ
              if (v) patchUi({ widgetOffset: null });
              flash(v ? 'เปิดระบบตู้บุญแล้ว' : 'พักระบบ เว็บ AI ใช้งานได้ปกติ');
            }}
          />
        </label>
      </header>

      <section class="pp-screen">
        <div class="tb-lcd pp-lcd">
          <div class="pp-lcd-top">
            <span>
              {meta ? (
                <>
                  <Icon name={SECT_ICON[state.sect!]} size={13} /> {meta.templeName}
                </>
              ) : (
                'ยังไม่ได้เลือกสาย'
              )}
            </span>
            <span>ยอดคงเหลือ</span>
          </div>
          <div class="pp-lcd-num">
            <span class="tb-seg" data-ghost="8888">
              <span>{faith > 9999 ? '9999' : faith}</span>
            </span>
            <span class="pp-lcd-unit">{meta ? meta.unit : 'แต้มบุญ'}</span>
          </div>
          <div class="pp-lcd-status">
            <span>{statusText}</span>
            <span>ส่งแล้ว {state.promptCount}</span>
          </div>
        </div>
        {tab.site ? (
          <button
            type="button"
            class="tb-btn tb-btn--red tb-btn--block pp-main-btn"
            disabled={!systemOn || !tab.connected}
            onClick={openKiosk}
          >
            <Icon name="coin" size={19} />
            {tab.connected ? 'เปิดตู้เติมบุญในหน้านี้' : 'รีเฟรชหน้าเว็บก่อน 1 ครั้ง'}
          </button>
        ) : (
          <div class="pp-sites">
            {AI_SITES.map((s) => (
              <button
                key={s.id}
                type="button"
                class="tb-btn tb-btn--sm"
                onClick={() => chrome.tabs.create({ url: s.url })}
              >
                {s.label}
                <Icon name="external" size={13} />
              </button>
            ))}
          </div>
        )}
      </section>

      <nav class="pp-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'main'}
          class={view === 'main' ? 'is-on' : ''}
          onClick={() => setView('main')}
        >
          <Icon name="sliders" size={15} /> ใช้งาน
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'demo'}
          class={view === 'demo' ? 'is-on' : ''}
          onClick={() => setView('demo')}
        >
          <Icon name="play" size={15} /> โหมดเดโม่
          {trialPending && <span class="pp-dot" title="ด่านพิเศษรออยู่" />}
        </button>
      </nav>

      {view === 'main' && (
        <>
          <section class="pp-card pp-card--tight">
            <div class="pp-seg">
              {(['buddhism', 'christianity', 'agi_cult'] as SectType[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  class={`pp-seg-btn tb-sect-${s} ${state.sect === s ? 'is-on' : ''}`}
                  onClick={() => chooseSect(s)}
                >
                  <Icon name={SECT_ICON[s]} size={18} />
                  <span>{SECT_META[s].shortName}</span>
                </button>
              ))}
            </div>
          </section>

          <section class="pp-card">
            <div class="pp-row">
              <Icon name="kiosk" size={18} />
              <div class="pp-row-text">
                <b>ป้ายตู้บุญมุมจอ</b>
              </div>
              <Toggle
                on={settings.ui.showWidget}
                label="แสดงป้ายตู้บุญ"
                onChange={(v) => patchUi(v ? { showWidget: true, widgetOffset: null, widgetCollapsed: false } : { showWidget: false })}
              />
            </div>
            <div class={`pp-row ${camReady ? '' : 'is-disabled'}`}>
              <Icon name="camera" size={18} />
              <div class="pp-row-text">
                <b>กระจกกล้อง</b>
                {!camReady && <small>ยังไม่ได้เปิดโหมดกล้อง ตั้งที่ปุ่มอุปกรณ์ด้านล่าง</small>}
              </div>
              <Toggle
                on={camReady && settings.ui.showCamera}
                label="แสดงกระจกกล้อง"
                onChange={(v) => camReady && patchUi({ showCamera: v })}
              />
            </div>
            <div class="pp-row">
              <Icon name={sound ? 'sound' : 'soundOff'} size={18} />
              <div class="pp-row-text">
                <b>เสียงประกอบ</b>
              </div>
              <Toggle on={sound} label="เสียงประกอบ" onChange={(v) => patchHardware({ soundEnabled: v })} />
            </div>
            {settings.ui.widgetOffset && (
              <button
                type="button"
                class="tb-btn tb-btn--ghost tb-btn--sm pp-linkbtn"
                onClick={() => patchUi({ widgetOffset: null, widgetCollapsed: false })}
              >
                <Icon name="reset" size={14} /> ย้ายป้ายกลับมุมขวาล่าง
              </button>
            )}
          </section>
        </>
      )}

      {view === 'demo' && (
        <>
          <section class="pp-card">
            <button type="button" class="tb-btn tb-btn--gold tb-btn--block" onClick={resetDemo}>
              <Icon name="reset" size={17} />
              เริ่มรอบเดโม่ใหม่
            </button>
            <p class="pp-note">
              ยอดและตัวนับกลับเป็น 0 ข้อความที่ 2 จะติดด่านพิเศษแน่นอน{' '}
              <span class={`tb-chip ${trialPending ? 'tb-chip--accent' : ''}`}>
                {trialPending ? 'ด่านรออยู่' : 'ด่านผ่านแล้ว'}
              </span>
            </p>
            <div class="tb-label pp-mt">ตั้งยอดเร็ว และเรียกฉากทันที</div>
            <div class="pp-grid3">
              <button
                type="button"
                class="tb-btn tb-btn--sm"
                onClick={() => {
                  adjustFaith(30);
                  playKioskCoin(sound);
                }}
              >
                +30
              </button>
              <button
                type="button"
                class="tb-btn tb-btn--sm"
                onClick={() => patchState({ faith: 12, kioskLocked: false })}
              >
                ยอดต่ำ 12
              </button>
              <button
                type="button"
                class="tb-btn tb-btn--sm"
                onClick={() => patchState({ faith: 0, kioskLocked: true })}
              >
                หมด 0
              </button>
            </div>
            <div class="pp-grid2 pp-gap">
              <button
                type="button"
                class="tb-btn tb-btn--sm"
                disabled={!state.sect || !tab.connected}
                onClick={() => {
                  patchState({ prompt2TrialActive: true });
                  window.close();
                }}
              >
                <Icon name="candle" size={15} /> ด่านพิเศษ
              </button>
              <button type="button" class="tb-btn tb-btn--sm" disabled={!tab.connected} onClick={simulateSin}>
                <Icon name="bolt" size={15} /> ด่า AI
              </button>
            </div>
            <div class="pp-row pp-mt">
              <Icon name="pray" size={18} />
              <div class="pp-row-text">
                <b>บังคับพนมมือตอน AI ตอบ</b>
                <small>ปล่อยมือ AI หยุดทันที</small>
              </div>
              <Toggle
                on={settings.hardware.requireHandsWhileStreaming}
                label="บังคับพนมมือ"
                onChange={(v) => patchHardware({ requireHandsWhileStreaming: v })}
              />
            </div>
          </section>
        </>
      )}

      <footer class="pp-foot">
        <button
          type="button"
          class="tb-btn tb-btn--ghost tb-btn--sm"
          onClick={openSidePanel}
          disabled={!tab.id}
        >
          <Icon name="panel" size={15} /> กล้องแถบข้าง
        </button>
        <button
          type="button"
          class="tb-btn tb-btn--ghost tb-btn--sm"
          onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('src/setup/setup.html') })}
        >
          <Icon name="mic" size={15} /> อุปกรณ์
        </button>
        <button
          type="button"
          class="tb-btn tb-btn--ghost tb-btn--sm"
          onClick={() => chrome.runtime.openOptionsPage()}
        >
          <Icon name="sliders" size={15} /> ตั้งค่า
        </button>
      </footer>

      {toast && (
        <div class="pp-toast" role="status">
          <Icon name="check" size={15} /> {toast}
        </div>
      )}
    </div>
  );
}

const root = document.getElementById('app');
if (root) render(<PopupApp />, root);
