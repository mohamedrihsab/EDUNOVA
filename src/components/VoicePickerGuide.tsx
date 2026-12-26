import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Volume2,
  X,
} from 'lucide-react';
import {
  AUDIO_LANGUAGES,
  audioGuide,
  type AudioGuideState,
  type InstalledVoiceInfo,
} from '../services/audioGuideService';
import type { AudioLangCode } from '../data/class1Canonical';

interface VoicePickerGuideProps {
  open: boolean;
  initialLang?: AudioLangCode;
  onClose: () => void;
}

type PlatformKey = 'android' | 'ios' | 'windows' | 'macos' | 'chrome';

const PLATFORM_GUIDES: Record<
  PlatformKey,
  { label: string; steps: string[] }
> = {
  android: {
    label: 'Android',
    steps: [
      'Open Settings > System > Languages & input > Text-to-speech output.',
      'Select Speech Services by Google, then tap the gear icon > Install voice data.',
      'Download English (India) — plus Malayalam, Hindi, or Arabic if needed — then return and tap Refresh Voices.',
    ],
  },
  ios: {
    label: 'iPhone / iPad',
    steps: [
      'Open Settings > Accessibility > Spoken Content > Voices.',
      'Tap English > India and download Veena or Rishi (Enhanced voice sounds clearer).',
      'Close and reopen Safari, then return here and tap Refresh Voices.',
    ],
  },
  windows: {
    label: 'Windows',
    steps: [
      'Open Settings > Time & language > Language & region > Add a language.',
      'Add English (India) and make sure Speech / Text-to-speech is checked.',
      'Restart Microsoft Edge or Chrome (Edge includes Neerja / Prabhat Indian English voices) and tap Refresh Voices.',
    ],
  },
  macos: {
    label: 'macOS',
    steps: [
      'Open System Settings > Accessibility > Spoken Content > System Voice.',
      'Click Manage Voices, search for India, and download Veena, Lekha, or Rishi.',
      'Return to the browser and tap Refresh Voices to select the new voice.',
    ],
  },
  chrome: {
    label: 'Chrome Desktop',
    steps: [
      'Chrome uses your computer voices plus built-in Google voices (look for Google हिन्दी / en-IN where offered).',
      'For the clearest free Indian English voice on desktop, open this app in Microsoft Edge (Neerja / Prabhat) or install your OS English (India) voice pack.',
      'Tap Refresh Voices below after installing a voice pack.',
    ],
  },
};

function detectDefaultPlatform(): PlatformKey {
  if (typeof navigator === 'undefined') return 'android';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  if (/macintosh|mac os x/.test(ua)) return 'macos';
  if (/win/.test(ua)) return 'windows';
  return 'chrome';
}

export const VoicePickerGuide: React.FC<VoicePickerGuideProps> = ({
  open,
  initialLang = 'en-IN',
  onClose,
}) => {
  const [selectedLang, setSelectedLang] = useState<AudioLangCode>(initialLang);
  const [platform, setPlatform] = useState<PlatformKey>(() => detectDefaultPlatform());
  const [audioState, setAudioState] = useState<AudioGuideState>(() => audioGuide.getState());
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    setSelectedLang(initialLang);
  }, [initialLang, open]);

  useEffect(() => {
    if (!open) return;
    const unsub = audioGuide.subscribe(setAudioState);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unsub();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const langMeta = AUDIO_LANGUAGES.find((l) => l.code === selectedLang) || AUDIO_LANGUAGES[0];

  const voiceSupport = useMemo(
    () => audioGuide.getVoiceSupport(selectedLang),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedLang, audioState.availableVoiceCount, audioState.preferredVoicesByLang, refreshTick],
  );

  const installedVoices: InstalledVoiceInfo[] = useMemo(
    () => audioGuide.listInstalledVoices(selectedLang),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedLang, audioState.availableVoiceCount, refreshTick],
  );

  const matchingVoices = installedVoices.filter((v) => v.isLangMatch);
  const otherVoices = installedVoices.filter((v) => !v.isLangMatch);
  const savedVoiceName = audioState.preferredVoicesByLang[selectedLang] || '';

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] text-slate-900 dark:text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30]">
          <div className="min-w-0">
            <h2 id="voice-guide-title" className="text-base sm:text-lg font-bold leading-tight">
              Voice Picker & Indian English Setup
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose an installed free voice on this device · Zero API keys required
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice guide"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Language Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            {AUDIO_LANGUAGES.map((meta) => (
              <button
                key={meta.code}
                type="button"
                onClick={() => setSelectedLang(meta.code)}
                className={`flex-1 min-w-[78px] min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  selectedLang === meta.code
                    ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {meta.shortLabel} · {meta.label.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Current Voice Detection Status */}
          <div
            className={`rounded-xl border p-4 flex flex-wrap items-start justify-between gap-3 ${
              voiceSupport.hasNativeVoice
                ? 'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                : 'border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              {voiceSupport.hasNativeVoice ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-xs leading-relaxed">
                <div className="font-semibold text-sm">
                  {voiceSupport.hasNativeVoice
                    ? `${langMeta.label} voice detected on this device`
                    : `No native ${langMeta.label} voice detected on this device`}
                </div>
                <div className="opacity-85 font-mono-num">
                  Active voice: {voiceSupport.voiceName || 'Browser default'} · {installedVoices.length} total voices found
                </div>
                {!voiceSupport.hasNativeVoice && selectedLang === 'en-IN' && (
                  <div>
                    Without an installed <span className="font-semibold">en-IN</span> voice pack, browsers automatically substitute US or UK English. Install the free Indian English voice pack below and tap Refresh Voices.
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  audioGuide.refreshVoiceSupport(selectedLang);
                  setRefreshTick((t) => t + 1);
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => audioGuide.testVoice(selectedLang)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Preview
              </button>
            </div>
          </div>

          {audioState.audioError && (
            <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
              {audioState.audioError}
            </div>
          )}

          {/* Voice Selector */}
          <div className="space-y-2.5">
            <label htmlFor="voice-picker-select" className="block text-sm font-semibold">
              Preferred voice for {langMeta.label}
            </label>
            <select
              id="voice-picker-select"
              value={savedVoiceName}
              onChange={(e) => {
                audioGuide.setPreferredVoice(selectedLang, e.target.value || null);
                setRefreshTick((t) => t + 1);
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="">
                Auto (Strict {selectedLang === 'en-IN' ? 'Indian English en-IN' : langMeta.label})
              </option>
              {matchingVoices.length > 0 && (
                <optgroup label={`Recommended ${langMeta.label} Voices`}>
                  {matchingVoices.map((v) => (
                    <option key={`${v.name}-${v.lang}`} value={v.name}>
                      {v.name} ({v.lang}){v.localService ? ' · Local' : ' · Online'}
                    </option>
                  ))}
                </optgroup>
              )}
              {otherVoices.length > 0 && (
                <optgroup label="Other Installed Voices (Manual Fallback)">
                  {otherVoices.map((v) => (
                    <option key={`${v.name}-${v.lang}`} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your choice is saved on this device. Leave on <span className="font-medium">Auto</span> so EduNova always prefers authentic Indian English voices whenever installed.
            </p>
          </div>

          {/* Free OS Voice-Pack Setup Guide */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-sm font-semibold">
              How to add a free {selectedLang === 'en-IN' ? 'Indian English' : langMeta.label} voice
            </div>

            <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
              {(Object.keys(PLATFORM_GUIDES) as PlatformKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPlatform(key)}
                  className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    platform === key
                      ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {PLATFORM_GUIDES[key].label}
                </button>
              ))}
            </div>

            <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-decimal list-inside leading-relaxed">
              {PLATFORM_GUIDES[platform].steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
