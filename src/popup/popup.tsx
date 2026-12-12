import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { DEFAULT_FAITH_STATE, DEFAULT_SETTINGS, SECT_META } from '../shared/defaults';
import { adjustFaith, patchSettings, patchState, resetDemoState, subscribeStore } from '../shared/storage';
import { FaithState, SectType, SettingsConfig } from '../shared/types';
import { playDivineSuccess, playKioskCoin } from '../shared/soundSynth';

function PopupApp() {
  const [state, setState] = useState<FaithState>(DEFAULT_FAITH_STATE);
  const [settings, setSettings] = useState<SettingsConfig>(DEFAULT_SETTINGS);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [activeTabId, setActiveTabId] = useState<number | null>(null);

  useEffect(() => {
    chrome.tabs
      .query({ active: true, currentWindow: true })
      .then(([tab]) => {
        if (tab?.id) setActiveTabId(tab.id);
      })
      .catch(() => {});

    return subscribeStore((snap) => {
      setState(snap.state);
      setSettings(snap.settings);
    });
  }, []);

  const sectMeta = state.sect ? SECT_META[state.sect] : null;
  const displayFaith = Math.max(0, Math.ceil(state.faith));

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 2200);
  };

  const handleResetDemo = async () => {
    await resetDemoState(null);
    playDivineSuccess(settings.hardware.soundEnabled);
    showToast('🎬 รีเซ็ตรอบเดโม่แล้ว! พร้อมเลือกศาสนาและล็อกด่านครั้งที่ 2');
  };

  const handleSelectSect = async (sect: SectType) => {
    await patchState({ sect });
    playKioskCoin(settings.hardware.soundEnabled);
    showToast(`เปลี่ยนเป็น ${SECT_META[sect].emoji} ${SECT_META[sect].name} แล้ว`);
  };

  const handleToggleBypass = async () => {
    const next = !settings.emergencyBypass;
    await patchSettings({ emergencyBypass: next });
    showToast(next ? '🚨 เปิดโหมดฉุกเฉิน: ปิดการบล็อกทั้งหมดชั่วคราว' : '✅ กลับมาเปิดระบบตู้เติมบุญตามปกติ');
  };

  const handleOpenSidePanel = async () => {
    try {
      if (activeTabId) {
        // เรียกเป็นคำสั่งแรกทันทีเพื่อให้ Chrome รับ User Gesture ได้ 100%
        await chrome.sidePanel.open({ tabId: activeTabId });
        await patchSettings({
          hardware: { ...settings.hardware, useSidePanelForCamera: true }
        });
        window.close();
      } else {
        showToast('กรุณาเปิดแท็บเว็บ AI ก่อนเปิดแถบข้าง');
      }
    } catch {
      showToast('ไม่สามารถเปิดแถบข้างได้ในแท็บนี้');
    }
  };

  return (
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Header */}
      <div
        style={{
          background: sectMeta
            ? sectMeta.bgGradient
            : 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
          borderRadius: '14px',
          padding: '12px 14px',
          boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
          border: '2px solid rgba(255,255,255,0.22)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 800 }}>🏧 ตู้เติมบุญ AI</div>
            <div style={{ fontSize: '11px', opacity: 0.9 }}>
              {sectMeta ? `${sectMeta.emoji} ${sectMeta.templeName}` : 'ยังไม่ได้เลือกนิกาย'}
            </div>
          </div>
          <div
            style={{
              background: 'rgba(15,23,42,0.72)',
              padding: '6px 10px',
              borderRadius: '10px',
              textAlign: 'right'
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#fde047' }}>
              {displayFaith}
            </div>
            <div style={{ fontSize: '10px', color: '#e2e8f0' }}>
              {sectMeta ? sectMeta.unit : 'แต้มบุญ'}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            background: 'rgba(0,0,0,0.24)',
            padding: '5px 8px',
            borderRadius: '8px'
          }}
        >
          <span>ส่งไปแล้ว: {state.promptCount} ครั้ง</span>
          <span>
            {state.demoLockPrompt2 && state.promptCount <= 1 && !state.prompt2TrialCleared
              ? '🎯 ล็อกด่านครั้งที่ 2: พร้อม'
              : '🔓 ด่านครั้งที่ 2: ผ่านแล้ว'}
          </span>
        </div>
      </div>

      {/* Emergency Bypass */}
      <button
        onClick={handleToggleBypass}
        style={{
          padding: '9px 12px',
          borderRadius: '10px',
          border: settings.emergencyBypass ? '2px solid #ef4444' : '1px solid #334155',
          background: settings.emergencyBypass ? '#7f1d1d' : '#1e293b',
          color: '#fff',
          fontWeight: 700,
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <span>🚨 Emergency Bypass (ปุ่มฉุกเฉินหน้าเวที)</span>
        <span
          style={{
            padding: '2px 8px',
            borderRadius: '99px',
            fontSize: '11px',
            background: settings.emergencyBypass ? '#ef4444' : '#475569'
          }}
        >
          {settings.emergencyBypass ? 'เปิดอยู่' : 'ปิด'}
        </span>
      </button>

      {/* Prominent Stage Demo Reset */}
      <button
        onClick={handleResetDemo}
        style={{
          padding: '12px',
          borderRadius: '12px',
          border: '2px solid #fde047',
          background: 'linear-gradient(135deg, #dc2626 0%, #ea580c 100%)',
          color: '#fff',
          fontWeight: 800,
          fontSize: '14px',
          cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(234, 88, 12, 0.45)'
        }}
      >
        🎬 เริ่มรอบเดโม่ (Reset Demo)
      </button>

      {/* Quick Sect Switcher */}
      <div
        style={{
          background: '#1e293b',
          borderRadius: '12px',
          padding: '10px',
          border: '1px solid #334155'
        }}
      >
        <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>
          สลับศาสนา / นิกายทันใจ
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
          {(['buddhism', 'christianity', 'agi_cult'] as SectType[]).map((s) => {
            const m = SECT_META[s];
            const active = state.sect === s;
            return (
              <button
                key={s}
                onClick={() => handleSelectSect(s)}
                style={{
                  padding: '7px 4px',
                  borderRadius: '9px',
                  border: active ? `2px solid ${m.accentColor}` : '1px solid #475569',
                  background: active ? 'rgba(255,255,255,0.12)' : '#0f172a',
                  color: '#f8fafc',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: active ? 800 : 500
                }}
              >
                <div style={{ fontSize: '16px' }}>{m.emoji}</div>
                <div>{s === 'buddhism' ? 'พุทธมู' : s === 'christianity' ? 'คริสต์' : 'Jensen'}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Faith Controls & Hardcore Prayer Mode */}
      <div
        style={{
          background: '#1e293b',
          borderRadius: '12px',
          padding: '10px',
          border: '1px solid #334155',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={() => {
              adjustFaith(30);
              playKioskCoin(settings.hardware.soundEnabled);
            }}
            style={{
              flex: 1,
              padding: '7px',
              borderRadius: '8px',
              border: '1px solid #22c55e',
              background: '#14532d',
              color: '#dcfce7',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            +30 บุญไว
          </button>
          <button
            onClick={() => patchState({ faith: 12 })}
            style={{
              flex: 1,
              padding: '7px',
              borderRadius: '8px',
              border: '1px solid #f59e0b',
              background: '#78350f',
              color: '#fef3c7',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            เทสบุญต่ำ (12)
          </button>
          <button
            onClick={() => patchState({ faith: 0, kioskLocked: true })}
            style={{
              flex: 1,
              padding: '7px',
              borderRadius: '8px',
              border: '1px solid #ef4444',
              background: '#7f1d1d',
              color: '#fee2e2',
              fontWeight: 700,
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            บุญหมด (0)
          </button>
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            cursor: 'pointer',
            color: '#e2e8f0'
          }}
        >
          <input
            type="checkbox"
            checked={settings.hardware.requireHandsWhileStreaming}
            onChange={(e) =>
              patchSettings({
                hardware: {
                  ...settings.hardware,
                  requireHandsWhileStreaming: (e.target as HTMLInputElement).checked
                }
              })
            }
          />
          <span>🙏 บังคับพนมมือค้างขณะ AI พิมพ์ (ปล่อยมือ = หยุดตอบ!)</span>
        </label>
      </div>

      {/* Footer Navigation */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
        <button
          onClick={handleOpenSidePanel}
          style={{
            padding: '8px 6px',
            borderRadius: '8px',
            border: '1px solid #475569',
            background: '#1e293b',
            color: '#e2e8f0',
            fontSize: '11px',
            cursor: 'pointer'
          }}
        >
          📷 กล้องแถบข้าง
        </button>
        <button
          onClick={() => chrome.tabs.create({ url: chrome.runtime.getURL('src/setup/setup.html') })}
          style={{
            padding: '8px 6px',
            borderRadius: '8px',
            border: '1px solid #475569',
            background: '#1e293b',
            color: '#e2e8f0',
            fontSize: '11px',
            cursor: 'pointer'
          }}
        >
          🎙️ ตั้งค่าสิทธิ์
        </button>
        <button
          onClick={() => chrome.runtime.openOptionsPage()}
          style={{
            padding: '8px 6px',
            borderRadius: '8px',
            border: '1px solid #475569',
            background: '#1e293b',
            color: '#e2e8f0',
            fontSize: '11px',
            cursor: 'pointer'
          }}
        >
          ⚙️ ตั้งค่าระบบ
        </button>
      </div>

      {statusMsg && (
        <div
          style={{
            background: '#0284c7',
            color: '#fff',
            padding: '7px 10px',
            borderRadius: '8px',
            fontSize: '11px',
            textAlign: 'center',
            fontWeight: 600
          }}
        >
          {statusMsg}
        </div>
      )}
    </div>
  );
}

const root = document.getElementById('app');
if (root) {
  render(<PopupApp />, root);
}
