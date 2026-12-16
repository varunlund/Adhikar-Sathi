import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquareText,
  Send,
  X,
  RefreshCw,
  ShieldAlert,
  HelpCircle
} from 'lucide-react';
import { ChatMessage, LanguageCode, GovernmentScheme, EligibilityEvaluation, CitizenProfile } from '../types';
import { OFFICIAL_GOVERNMENT_SCHEMES } from '../data/schemesData';
import { generateSuggestedFollowUps } from '../engine/schemeAssistant';
import { t } from '../i18n/languages';
import { getLocalizedScheme } from '../i18n/schemes';

interface ChatbotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: LanguageCode;
  onNavigateToDiscovery: () => void;
  activeScheme?: GovernmentScheme;
  activeEvaluation?: EligibilityEvaluation;
  userProfile?: CitizenProfile;
  onSelectScheme?: (scheme: GovernmentScheme | undefined) => void;
  onApplyChatProfile?: (profile: CitizenProfile) => void;
  onViewSchemeFromChat?: (scheme: GovernmentScheme) => void;
}

export const ChatbotDrawer: React.FC<ChatbotDrawerProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  onNavigateToDiscovery,
  activeScheme: propActiveScheme,
  activeEvaluation,
  userProfile,
  onSelectScheme,
  onApplyChatProfile,
  onViewSchemeFromChat
}) => {
  const [selectedScheme, setSelectedScheme] = useState<GovernmentScheme | undefined>(propActiveScheme);
  const [chatProfile, setChatProfile] = useState<CitizenProfile>(userProfile || {});
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);

  useEffect(() => {
    setSelectedScheme(propActiveScheme);
  }, [propActiveScheme]);

  useEffect(() => {
    if (userProfile) {
      setChatProfile((prev) => ({ ...prev, ...userProfile }));
    }
  }, [userProfile]);

  const locSelectedScheme = selectedScheme
    ? getLocalizedScheme(selectedScheme, currentLanguage)
    : undefined;

  const getWelcomeText = (scheme?: GovernmentScheme) => {
    if (scheme) {
      const locScheme = getLocalizedScheme(scheme, currentLanguage);
      return t(currentLanguage, 'chatbotWelcomeWithScheme', { scheme: locScheme.name });
    }
    return t(currentLanguage, 'chatbotWelcomeGeneral');
  };

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    if (isOpen) {
      setMessages([
        {
          id: 'welcome_' + Date.now(),
          sender: 'assistant',
          text: getWelcomeText(selectedScheme),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setSuggestedPrompts(generateSuggestedFollowUps(selectedScheme, activeEvaluation, currentLanguage));
    }
  }, [selectedScheme?.id, currentLanguage, isOpen]);

  const drawerScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && drawerScrollRef.current) {
      drawerScrollRef.current.scrollTop = drawerScrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const historyContext = messages.map(m => ({ sender: m.sender, text: m.text }));
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyContext,
          language: currentLanguage,
          activeSchemeId: selectedScheme?.id,
          evaluation: activeEvaluation,
          userProfile: chatProfile
        })
      });

      if (!response.ok) {
        throw new Error('Chatbot response error');
      }

      const data = await response.json();
      if (data.extractedProfile) {
        setChatProfile((prev) => ({ ...prev, ...data.extractedProfile }));
      }

      const aiMsg: ChatMessage = {
        id: 'ai_' + Date.now(),
        sender: 'assistant',
        text: data.reply || t(currentLanguage, 'chatbotNoInfo'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        matchedSchemesPreview: Array.isArray(data.matchedSchemesPreview) ? data.matchedSchemesPreview : undefined
      };

      setMessages(prev => [...prev, aiMsg]);

      if (data.suggestedFollowUps && data.suggestedFollowUps.length > 0) {
        setSuggestedPrompts(data.suggestedFollowUps);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          sender: 'assistant',
          text: t(currentLanguage, 'chatbotErrorConnect'),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearSchemeContext = () => {
    setSelectedScheme(undefined);
    if (onSelectScheme) onSelectScheme(undefined);
  };

  const handleSelectSchemeFromDropdown = (schemeId: string) => {
    const target = OFFICIAL_GOVERNMENT_SCHEMES.find(s => s.id === schemeId);
    setSelectedScheme(target);
    if (onSelectScheme) onSelectScheme(target);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-2xs flex justify-end">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between border-l border-slate-200">
        {/* Header */}
        <div className="bg-[#0F2942] text-white p-4 border-b border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold shadow-2xs shrink-0">
                <MessageSquareText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base tracking-tight text-white truncate">
                  {t(currentLanguage, 'chatbotHeaderTitle')}
                </h3>
                <p className="text-[11px] text-slate-300 truncate">
                  {t(currentLanguage, 'chatbotHeaderSub')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              title={t(currentLanguage, 'closeAssistant')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Context Banner */}
          {locSelectedScheme ? (
            <div className="mt-3 p-2.5 bg-slate-800/80 border border-emerald-500/40 rounded-xl flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  {t(currentLanguage, 'activeSchemeContext')}
                </span>
                <span className="font-bold text-emerald-200 truncate block">
                  {locSelectedScheme.name}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearSchemeContext}
                className="text-[11px] px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                {t(currentLanguage, 'clearContext')}
              </button>
            </div>
          ) : (
            <div className="mt-3 flex items-center space-x-2 text-xs">
              <span className="text-[11px] text-slate-300 shrink-0">
                {t(currentLanguage, 'focusOnScheme')}
              </span>
              <select
                onChange={(e) => handleSelectSchemeFromDropdown(e.target.value)}
                defaultValue=""
                className="w-full min-h-[36px] bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-lg px-2.5 py-1 focus:ring-1 focus:ring-emerald-500"
              >
                <option value="" disabled>
                  {t(currentLanguage, 'selectSchemePlaceholder')}
                </option>
                {OFFICIAL_GOVERNMENT_SCHEMES.map(s => {
                  const locS = getLocalizedScheme(s, currentLanguage);
                  return (
                    <option key={s.id} value={s.id}>
                      {locS.name} ({locS.displayCategory})
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        {/* Advisory Warning Banner */}
        <div className="bg-amber-50 border-b border-amber-200 p-2.5 px-4 text-[11px] text-amber-950 flex items-start space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>{t(currentLanguage, 'chatbotAdvisoryTitle')}</strong> {t(currentLanguage, 'chatbotAdvisoryBody')}
          </p>
        </div>

        {/* Chat Messages Body */}
        <div ref={drawerScrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 text-xs sm:text-sm">
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            return (
              <div
                key={m.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl p-3.5 leading-relaxed ${
                    isUser
                      ? 'bg-emerald-700 text-white rounded-tr-none shadow-2xs'
                      : 'bg-white text-slate-900 rounded-tl-none border border-slate-200 shadow-2xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.matchedSchemesPreview && m.matchedSchemesPreview.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                      {m.matchedSchemesPreview.map((preview) => {
                        const targetScheme = OFFICIAL_GOVERNMENT_SCHEMES.find((s) => s.id === preview.schemeId);
                        return (
                          <div
                            key={preview.schemeId}
                            className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-emerald-400 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-bold text-[#0F2942] text-xs leading-snug">
                                {preview.name}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 tabular-nums ${
                                  preview.status === 'LIKELY_ELIGIBLE'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {preview.matchScore}%
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{preview.benefitSummary}</p>
                            <div className="mt-2 flex items-center gap-2">
                              {targetScheme && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onViewSchemeFromChat) {
                                      onClose();
                                      onViewSchemeFromChat(targetScheme);
                                    } else {
                                      setSelectedScheme(targetScheme);
                                    }
                                  }}
                                  className="text-[11px] font-semibold text-emerald-800 hover:underline cursor-pointer"
                                >
                                  {t(currentLanguage, 'viewDetails')} →
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {onApplyChatProfile && Object.keys(chatProfile).length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onApplyChatProfile(chatProfile);
                          }}
                          className="w-full mt-1 py-1.5 px-3 bg-[#0F2942] hover:bg-[#163B5E] text-white text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          {t(currentLanguage, 'evaluateEligibilityNow')} →
                        </button>
                      )}
                    </div>
                  )}
                  <div
                    className={`text-[10px] mt-1 text-right ${
                      isUser ? 'text-emerald-200' : 'text-slate-400'
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-xl rounded-tl-none p-3 border border-slate-200 flex items-center space-x-2 text-xs text-slate-600 shadow-2xs">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-700" />
                <span>{t(currentLanguage, 'chatbotLoading')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestions Chips */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
          {suggestedPrompts.length > 0 && (
            <div className="mb-2.5">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center">
                <HelpCircle className="w-3 h-3 mr-1 text-emerald-700" />
                <span>{t(currentLanguage, 'suggestedQuestionsLabel')}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {suggestedPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(p)}
                    className="min-h-[32px] text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-950 hover:border-emerald-300 border border-slate-200 rounded-lg text-slate-700 transition-colors text-left cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-2 mt-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                locSelectedScheme
                  ? t(currentLanguage, 'chatInputWithScheme', { scheme: locSelectedScheme.name.slice(0, 28) })
                  : t(currentLanguage, 'chatInputGeneral')
              }
              className="flex-1 min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 text-slate-900"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="min-w-[42px] min-h-[42px] p-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl shadow-2xs transition-colors cursor-pointer flex items-center justify-center"
              title={t(currentLanguage, 'sendMessageTooltip')}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateToDiscovery();
              }}
              className="text-[11px] text-emerald-800 hover:text-emerald-950 font-semibold underline cursor-pointer"
            >
              {t(currentLanguage, 'checkAllRulesLink')} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
