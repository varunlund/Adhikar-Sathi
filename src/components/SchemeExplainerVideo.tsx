import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Captions,
  Maximize2,
  Minimize2,
  Sparkles,
  IndianRupee,
  CheckCircle2,
  Send
} from 'lucide-react';
import { GovernmentScheme, EligibilityEvaluation, LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES, t } from '../i18n/languages';
import { getLocalizedScheme } from '../i18n/schemes';

interface SchemeExplainerVideoProps {
  currentLanguage: LanguageCode;
  scheme: GovernmentScheme;
  evaluation?: EligibilityEvaluation;
}

interface FriendlyScene {
  badge: string;
  headline: string;
  friendlyLine: string;
  accentColor: string;
  pillClass: string;
  icon: React.ReactNode;
}

const SCENE_DURATION_SEC = 5.5;

/**
 * Ranks available free browser speechSynthesis voices so natural/neural
 * voices (Microsoft Online Natural, Google Indian languages, Apple Enhanced)
 * are always chosen automatically over robotic fallback voices.
 */
function pickBestFreeNaturalVoice(
  voices: SpeechSynthesisVoice[],
  targetLocale: string
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const targetLower = targetLocale.toLowerCase();
  const langPrefix = targetLower.split('-')[0];

  const matching = voices.filter((v) => {
    const vl = v.lang.toLowerCase();
    return vl === targetLower || vl.startsWith(`${langPrefix}-`) || vl === langPrefix;
  });

  if (matching.length === 0) return null;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    let score = 0;
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();

    if (lang === targetLower) score += 50;
    if (name.includes('natural') || name.includes('neural')) score += 120;
    if (name.includes('online')) score += 60;
    if (name.includes('google')) score += 90;
    if (name.includes('enhanced') || name.includes('premium') || name.includes('siri')) score += 80;
    if (
      name.includes('swara') ||
      name.includes('madhur') ||
      name.includes('neerja') ||
      name.includes('aarohi') ||
      name.includes('pallavi') ||
      name.includes('shruti') ||
      name.includes('tanishaa') ||
      name.includes('dhwani') ||
      name.includes('sapna') ||
      name.includes('lekha') ||
      name.includes('rishi') ||
      name.includes('ananya')
    ) {
      score += 40;
    }
    if (name.includes('espeak') || name.includes('festival')) score -= 80;
    return score;
  };

  return [...matching].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const SchemeExplainerVideo: React.FC<SchemeExplainerVideoProps> = ({
  currentLanguage,
  scheme,
  evaluation
}) => {
  const locScheme = useMemo(
    () => getLocalizedScheme(scheme, currentLanguage),
    [scheme, currentLanguage]
  );

  const langMeta = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0],
    [currentLanguage]
  );

  const scenes: FriendlyScene[] = useMemo(() => {
    const portalDomain = scheme.officialApplicationUrl.replace(/^https?:\/\//, '').split('/')[0];
    const topDocs = locScheme.requiredDocuments.slice(0, 2).join(', ');

    let checkLine = t(currentLanguage, 'videoFriendGeneral', {
      jurisdiction: locScheme.displayJurisdiction
    });
    let checkHeadline = locScheme.displayJurisdiction;

    if (evaluation) {
      if (evaluation.status === 'LIKELY_ELIGIBLE') {
        checkHeadline = t(currentLanguage, 'likelyEligible');
        checkLine = t(currentLanguage, 'videoFriendEligible');
      } else if (evaluation.status === 'MORE_INFO_REQUIRED') {
        checkHeadline = t(currentLanguage, 'moreInfoRequired');
        const missing = evaluation.missingFields.slice(0, 2).join(', ') || locScheme.displayCategory;
        checkLine = t(currentLanguage, 'videoFriendMoreInfo', { missing });
      } else {
        checkHeadline = t(currentLanguage, 'doesNotMatch');
        const reason =
          evaluation.disqualificationReason ||
          evaluation.unmatchedRules[0] ||
          locScheme.displayCategory;
        checkLine = t(currentLanguage, 'videoFriendNoMatch', { reason });
      }
    }

    return [
      {
        badge: t(currentLanguage, 'videoScene1Badge'),
        headline: locScheme.name,
        friendlyLine: t(currentLanguage, 'videoFriendSlide1', {
          name: locScheme.name,
          category: locScheme.displayCategory
        }),
        accentColor: '#10B981',
        pillClass: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300',
        icon: <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
      },
      {
        badge: t(currentLanguage, 'videoScene2Badge'),
        headline: locScheme.benefitAmount || locScheme.displayCategory,
        friendlyLine: t(currentLanguage, 'videoFriendSlide2', {
          benefit: locScheme.benefitSummary
        }),
        accentColor: '#F59E0B',
        pillClass: 'bg-amber-500/20 border-amber-400/40 text-amber-300',
        icon: <IndianRupee className="w-4 h-4 text-amber-300 shrink-0" />
      },
      {
        badge: t(currentLanguage, 'videoScene3Badge'),
        headline: checkHeadline,
        friendlyLine: checkLine,
        accentColor: '#38BDF8',
        pillClass: 'bg-sky-500/20 border-sky-400/40 text-sky-300',
        icon: <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
      },
      {
        badge: t(currentLanguage, 'videoScene4Badge'),
        headline: portalDomain,
        friendlyLine: t(currentLanguage, 'videoFriendSlide4', {
          docs: topDocs || t(currentLanguage, 'requiredDocs'),
          domain: portalDomain
        }),
        accentColor: '#2DD4BF',
        pillClass: 'bg-teal-500/20 border-teal-400/40 text-teal-300',
        icon: <Send className="w-4 h-4 text-teal-300 shrink-0" />
      }
    ];
  }, [locScheme, scheme.officialApplicationUrl, evaluation, currentLanguage]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const manualPauseRef = useRef(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [sceneElapsedSec, setSceneElapsedSec] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCenterFlash, setShowCenterFlash] = useState(false);

  const totalDurationSec = scenes.length * SCENE_DURATION_SEC;
  const currentTotalSec = sceneIndex * SCENE_DURATION_SEC + sceneElapsedSec;
  const overallPercent = Math.min(100, (currentTotalSec / totalDurationSec) * 100);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech errors
      }
    }
  }, []);

  // Load and listen for free OS/Browser neural voices (Chrome Google / Edge Natural / Apple)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  // Track fullscreen changes cleanly
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Autoplay smoothly when scrolled into view; pause when scrolled away
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!manualPauseRef.current) {
            setIsPlaying(true);
          }
        } else {
          setIsPlaying(false);
          stopSpeech();
        }
      },
      { threshold: 0.45 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [stopSpeech]);

  // Reset when scheme or language changes
  useEffect(() => {
    stopSpeech();
    setSceneIndex(0);
    setSceneElapsedSec(0);
  }, [scheme.id, currentLanguage, stopSpeech]);

  // Lightweight timer tick (4Hz — zero lag) for crisp YT scrubber progression
  useEffect(() => {
    if (!isPlaying) return;

    const startedAt = performance.now() - sceneElapsedSec * 1000;
    const interval = setInterval(() => {
      const elapsed = (performance.now() - startedAt) / 1000;
      if (elapsed >= SCENE_DURATION_SEC) {
        if (sceneIndex < scenes.length - 1) {
          setSceneElapsedSec(0);
          setSceneIndex((prev) => prev + 1);
        } else {
          setSceneElapsedSec(SCENE_DURATION_SEC);
          setIsPlaying(false);
          manualPauseRef.current = true;
        }
      } else {
        setSceneElapsedSec(elapsed);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [isPlaying, sceneIndex, scenes.length]);

  // Natural free voice narration synced cleanly to scene changes
  useEffect(() => {
    if (!isPlaying) {
      stopSpeech();
      return;
    }

    const activeScene = scenes[sceneIndex];
    if (!activeScene || isMuted) {
      stopSpeech();
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        stopSpeech();
        const voices =
          voicesRef.current.length > 0
            ? voicesRef.current
            : window.speechSynthesis.getVoices();
        const bestVoice = pickBestFreeNaturalVoice(voices, langMeta.speechLocale);

        const utterance = new SpeechSynthesisUtterance(activeScene.friendlyLine);
        utterance.lang = bestVoice?.lang || langMeta.speechLocale;
        if (bestVoice) utterance.voice = bestVoice;

        // Tuned warm conversational prosody
        utterance.rate = currentLanguage === 'en' ? 0.98 : 0.95;
        utterance.pitch = 1.02;

        utterance.onend = () => {
          // If voice finishes slightly after the visual bar, advance cleanly
          setIsPlaying((stillPlaying) => {
            if (!stillPlaying) return false;
            return true;
          });
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        // Silent visual progression continues smoothly
      }
    }

    return () => {
      stopSpeech();
    };
  }, [isPlaying, sceneIndex, isMuted, scenes, langMeta.speechLocale, currentLanguage, stopSpeech]);

  useEffect(() => {
    return () => stopSpeech();
  }, [stopSpeech]);

  const activeScene = scenes[sceneIndex] || scenes[0];

  const triggerCenterFlash = () => {
    setShowCenterFlash(true);
    setTimeout(() => setShowCenterFlash(false), 550);
  };

  const handleTogglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    triggerCenterFlash();
    if (isPlaying) {
      manualPauseRef.current = true;
      setIsPlaying(false);
      stopSpeech();
    } else {
      manualPauseRef.current = false;
      if (sceneIndex >= scenes.length - 1 && sceneElapsedSec >= SCENE_DURATION_SEC - 0.3) {
        setSceneIndex(0);
        setSceneElapsedSec(0);
      }
      setIsPlaying(true);
    }
  };

  const handleRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    manualPauseRef.current = false;
    stopSpeech();
    setSceneIndex(0);
    setSceneElapsedSec(0);
    setIsPlaying(true);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * totalDurationSec;
    const targetIdx = Math.min(scenes.length - 1, Math.floor(targetSec / SCENE_DURATION_SEC));
    const remSec = targetSec - targetIdx * SCENE_DURATION_SEC;

    manualPauseRef.current = false;
    setSceneIndex(targetIdx);
    setSceneElapsedSec(remSec);
    setIsPlaying(true);
  };

  const handleToggleFullscreen = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen unsupported
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={() => handleTogglePlay()}
      className="relative w-full min-h-[245px] sm:min-h-0 aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B1F33] via-[#0F2942] to-[#133A5C] border border-slate-300 shadow-md select-none cursor-pointer group flex flex-col justify-between"
    >
      {/* Subtle Civic Glow */}
      <div
        className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-emerald-400/10 blur-2xl"
        aria-hidden="true"
      />

      {/* Minimal Top Badge Overlay (Only inside player, zero extra rows) */}
      <div className="relative z-10 flex items-center justify-between px-3.5 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
        <div className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full border text-[10px] sm:text-xs font-bold uppercase tracking-wide ${activeScene.pillClass}`}>
          {activeScene.icon}
          <span>{activeScene.badge}</span>
        </div>

        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-200 bg-black/35 px-2.5 py-0.5 rounded-full tabular-nums">
          {t(currentLanguage, 'videoSlideOf', { current: sceneIndex + 1, total: scenes.length })}
        </span>
      </div>

      {/* Main Content Stage — generous open space on mobile & desktop */}
      <div
        key={`${scheme.id}-${sceneIndex}`}
        className="relative z-10 flex-1 flex flex-col justify-center px-4 py-2 sm:px-8 transition-opacity duration-300"
      >
        <h3 className="text-sm sm:text-2xl font-extrabold text-white leading-snug line-clamp-2 drop-shadow-xs">
          {activeScene.headline}
        </h3>
        <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-base font-medium text-slate-100/95 leading-relaxed line-clamp-3 max-w-2xl">
          {activeScene.friendlyLine}
        </p>
      </div>

      {/* Center YouTube-Style Play Overlay (when paused or briefly flashed on tap) */}
      {(!isPlaying || showCenterFlash) && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#0F2942]/85 border border-emerald-400/50 text-white flex items-center justify-center shadow-lg transition-transform duration-200">
            {isPlaying ? (
              <Pause className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5 fill-white" />
            )}
          </div>
        </div>
      )}

      {/* Bottom YouTube-Style Overlay: Captions + Slim Scrubber + Single Compact Control Row */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-30 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-3 pb-2 pt-5 sm:px-4 sm:pb-2.5 space-y-1.5"
      >
        {/* Subtle CC Overlay (desktop or when toggled on) */}
        {showCaptions && (
          <div className="hidden sm:block text-center px-3">
            <span className="inline-block bg-black/70 text-white text-xs px-2.5 py-1 rounded-md leading-snug line-clamp-1">
              {activeScene.friendlyLine}
            </span>
          </div>
        )}

        {/* Clickable YouTube-Style Scrubber Bar */}
        <div
          onClick={handleSeek}
          role="slider"
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(totalDurationSec)}
          aria-valuenow={Math.round(currentTotalSec)}
          tabIndex={0}
          className="relative h-3 flex items-center cursor-pointer group/bar"
        >
          <div className="w-full h-1 group-hover/bar:h-1.5 transition-all rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-200 ease-linear"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        {/* Single Slim YT Control Bar */}
        <div className="flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? t(currentLanguage, 'videoPauseBtn') : t(currentLanguage, 'videoPlayBtn')}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label={t(currentLanguage, 'videoRestartBtn')}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted((m) => !m);
              }}
              aria-label={isMuted ? t(currentLanguage, 'videoUnmuteBtn') : t(currentLanguage, 'videoMuteBtn')}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-amber-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              )}
            </button>

            <span className="text-[11px] font-medium text-slate-200 tabular-nums ml-1">
              {formatSeconds(currentTotalSec)} / {formatSeconds(totalDurationSec)}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowCaptions((c) => !c);
              }}
              aria-label={t(currentLanguage, 'videoCaptionsLabel')}
              className={`hidden sm:inline-flex p-1.5 rounded-lg transition-colors cursor-pointer ${
                showCaptions ? 'text-emerald-300 bg-white/15' : 'text-slate-300 hover:bg-white/15'
              }`}
            >
              <Captions className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Fullscreen"
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
