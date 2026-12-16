import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Square, RotateCcw, Keyboard, X, Check, ArrowRight, AlertTriangle } from 'lucide-react';
import { CitizenProfile, LanguageCode, DiscoveryMessage } from '../types';
import { SUPPORTED_LANGUAGES, t } from '../i18n/languages';

interface VoiceWorkflowModalProps {
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onCompleteProfile: (profile: CitizenProfile) => void;
  onSwitchToTyping: () => void;
  onClose: () => void;
}

export const VoiceWorkflowModal: React.FC<VoiceWorkflowModalProps> = ({
  currentLanguage,
  onLanguageChange,
  onCompleteProfile,
  onSwitchToTyping,
  onClose
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [profile, setProfile] = useState<CitizenProfile>({});
  const [conversation, setConversation] = useState<DiscoveryMessage[]>([
    {
      id: 'welcome_voice',
      sender: 'assistant',
      text: t(currentLanguage, 'voiceWelcome'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const recognitionRef = useRef<any>(null);
  const selectedLangConfig = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    setConversation(prev => {
      if (prev.length === 1 && prev[0].id === 'welcome_voice') {
        return [
          {
            ...prev[0],
            text: t(currentLanguage, 'voiceWelcome')
          }
        ];
      }
      return prev;
    });
  }, [currentLanguage]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = selectedLangConfig.speechLocale;

      recognition.onstart = () => {
        setIsListening(true);
        setPermissionError(null);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setPermissionError(t(currentLanguage, 'voicePermDenied'));
        } else if (event.error === 'no-speech') {
          // quietly reset
        } else {
          setPermissionError(t(currentLanguage, 'voiceServiceError', { error: event.error }));
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('Speech recognition init failed:', err);
      setVoiceSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentLanguage, selectedLangConfig.speechLocale]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedLangConfig.speechLocale;
    utterance.rate = 0.95;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (!recognitionRef.current) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setTranscript('');
    setIsEditingTranscript(false);
    setPermissionError(null);
    try {
      recognitionRef.current.lang = selectedLangConfig.speechLocale;
      recognitionRef.current.start();
    } catch (e) {
      console.warn('Start listening error:', e);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleProcessSpokenAnswer = async () => {
    if (!transcript.trim()) return;

    const userText = transcript.trim();
    const userMsg: DiscoveryMessage = {
      id: 'voice_user_' + Date.now(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversation(prev => [...prev, userMsg]);
    setTranscript('');
    setIsEditingTranscript(false);

    try {
      const historyContext = conversation.map(m => ({ sender: m.sender, text: m.text }));
      const response = await fetch('/api/ai/extract-requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          currentProfile: profile,
          history: historyContext,
          language: currentLanguage
        })
      });

      if (response.ok) {
        const data = await response.json();
        const updated = data.extractedProfile || profile;
        setProfile(updated);

        const aiMsg: DiscoveryMessage = {
          id: 'voice_ai_' + Date.now(),
          sender: 'assistant',
          text: data.nextQuestion,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          extractedProfileSnapshot: updated
        };

        setConversation(prev => [...prev, aiMsg]);
        speakText(data.nextQuestion);
      }
    } catch (err) {
      console.error('Voice process error:', err);
    }
  };

  const handleRepeatLastQuestion = () => {
    const lastAiMsg = [...conversation].reverse().find(m => m.sender === 'assistant');
    if (lastAiMsg) {
      speakText(lastAiMsg.text);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="bg-[#0F2942] text-white p-4 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 flex items-center justify-center text-white shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base truncate">{t(currentLanguage, 'voiceModalTitle')}</h3>
              <p className="text-[11px] text-slate-300 truncate">{t(currentLanguage, 'voiceModalSub')}</p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 shrink-0">
            <select
              value={currentLanguage}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              aria-label={t(currentLanguage, 'changeLanguage')}
              className="bg-slate-800 text-slate-100 border border-slate-700 text-xs rounded-lg px-2 py-1.5 max-w-[100px] sm:max-w-none focus:outline-hidden cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onClose}
              aria-label={t(currentLanguage, 'close')}
              className="min-w-[38px] min-h-[38px] p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Browser Voice Support Warning */}
        {!voiceSupported && (
          <div className="p-3 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{t(currentLanguage, 'voiceUnsupportedWarning')}</span>
            </div>
            <button
              type="button"
              onClick={onSwitchToTyping}
              className="px-2.5 py-1 bg-amber-200 hover:bg-amber-300 font-bold rounded-lg text-amber-950 text-xs shrink-0 cursor-pointer"
            >
              {t(currentLanguage, 'switchToTyping')}
            </button>
          </div>
        )}

        {/* Permission Error Message */}
        {permissionError && (
          <div className="p-3 bg-rose-50 border-b border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-800">
            <span>{permissionError}</span>
            <button
              type="button"
              onClick={onSwitchToTyping}
              className="px-2.5 py-1 bg-rose-200 font-bold rounded-lg text-rose-900 text-[11px] cursor-pointer"
            >
              {t(currentLanguage, 'useKeyboard')}
            </button>
          </div>
        )}

        {/* Voice Conversation Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50">
          {conversation.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-700 text-white rounded-tr-none'
                    : 'bg-white text-slate-900 rounded-tl-none border border-slate-200 shadow-2xs'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`text-[10px] uppercase font-bold ${
                    msg.sender === 'user' ? 'text-emerald-200' : 'text-slate-500'
                  }`}>
                    {msg.sender === 'user'
                      ? t(currentLanguage, 'youSpoke')
                      : t(currentLanguage, 'voiceAssistantLabel')}
                  </span>
                  {msg.sender === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => speakText(msg.text)}
                      className="text-slate-500 hover:text-emerald-700 p-1 cursor-pointer"
                      title={t(currentLanguage, 'readAloudTooltip')}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p>{msg.text}</p>
              </div>
            </div>
          ))}

          {/* Real-time Spoken Transcript Bubble */}
          {(isListening || transcript) && (
            <div className="flex justify-end">
              <div className="max-w-[88%] rounded-xl rounded-tr-none p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs sm:text-sm">
                <div className="flex items-center space-x-1.5 text-[10px] font-bold text-emerald-700 mb-1">
                  <Mic className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>
                    {t(currentLanguage, 'capturingVoiceLive', { lang: selectedLangConfig.nativeLabel })}
                  </span>
                </div>

                {isEditingTranscript ? (
                  <input
                    type="text"
                    value={transcript}
                    onChange={e => setTranscript(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && setIsEditingTranscript(false)}
                    className="w-full px-2.5 py-1.5 bg-white border border-emerald-400 rounded-lg text-xs text-slate-900 mt-1"
                    autoFocus
                  />
                ) : (
                  <p className="italic">
                    {transcript || t(currentLanguage, 'listeningPrompt')}
                  </p>
                )}

                {transcript && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-200">
                    <button
                      type="button"
                      onClick={handleProcessSpokenAnswer}
                      className="min-h-[36px] px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg shadow-2xs flex items-center space-x-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t(currentLanguage, 'confirmSendSpoken')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingTranscript(prev => !prev)}
                      className="min-h-[36px] px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs rounded-lg cursor-pointer"
                    >
                      {t(currentLanguage, 'editTextBtn')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Central Voice Controls Bar */}
        <div className="p-4 bg-white border-t border-slate-200">
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={handleRepeatLastQuestion}
                disabled={isSpeaking}
                className="min-w-[44px] min-h-[44px] p-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer flex items-center justify-center"
                title={t(currentLanguage, 'repeatQuestion')}
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 cursor-pointer ${
                  isListening
                    ? 'bg-rose-600 animate-pulse hover:bg-rose-700'
                    : 'bg-emerald-700 hover:bg-emerald-800'
                }`}
                title={isListening ? t(currentLanguage, 'stopSpeaking') : t(currentLanguage, 'startSpeaking')}
              >
                {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
              </button>

              {isSpeaking ? (
                <button
                  type="button"
                  onClick={() => {
                    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                    setIsSpeaking(false);
                  }}
                  className="min-w-[44px] min-h-[44px] p-3 rounded-full bg-slate-100 hover:bg-slate-200 text-rose-600 transition-colors cursor-pointer flex items-center justify-center"
                  title={t(currentLanguage, 'stopAudioSpeech')}
                >
                  <Square className="w-5 h-5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const last = conversation[conversation.length - 1];
                    if (last && last.sender === 'assistant') speakText(last.text);
                  }}
                  className="min-w-[44px] min-h-[44px] p-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer flex items-center justify-center"
                  title={t(currentLanguage, 'readAloudTooltip')}
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="text-center text-xs text-slate-500">
              {isListening ? (
                <span className="font-semibold text-emerald-700">
                  {t(currentLanguage, 'listeningStatus')}
                </span>
              ) : isSpeaking ? (
                <span className="font-semibold text-[#0F2942]">
                  {t(currentLanguage, 'speakingStatus')}
                </span>
              ) : (
                <span>{t(currentLanguage, 'tapMicHint')}</span>
              )}
            </div>
          </div>

          {Object.keys(profile).length > 0 && (
            <div className="mt-3 p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap gap-1.5 text-[11px] text-slate-700">
              {profile.state && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-medium">{profile.state}</span>}
              {profile.age !== undefined && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-medium">{profile.age} {t(currentLanguage, 'yrsUnit')}</span>}
              {profile.annualFamilyIncome !== undefined && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-medium">₹{profile.annualFamilyIncome.toLocaleString('en-IN')}</span>}
              {profile.casteCategory && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-medium">{profile.casteCategory}</span>}
              {profile.occupation && <span className="px-2 py-0.5 bg-white border border-slate-200 rounded font-medium">{profile.occupation.replace(/_/g, ' ')}</span>}
            </div>
          )}

          {/* Action Row */}
          <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            <button
              type="button"
              onClick={onSwitchToTyping}
              className="min-h-[40px] inline-flex items-center justify-center space-x-1.5 text-xs text-slate-700 hover:text-[#0F2942] font-semibold px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>{t(currentLanguage, 'switchTypedInput')}</span>
            </button>

            <button
              type="button"
              onClick={() => onCompleteProfile(profile)}
              className="min-h-[42px] px-4 py-2 bg-[#0F2942] hover:bg-[#163B5E] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
            >
              <span>{t(currentLanguage, 'confirmEvaluate')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
