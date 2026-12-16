import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Compass,
  MessageSquareText,
  ArrowRight,
  ArrowLeft,
  MapPin,
  IndianRupee,
  GraduationCap,
  Users,
  Check,
  FileCheck2,
  Search,
  Sliders,
  ChevronRight,
  Send,
  RefreshCw,
  Tractor,
  Briefcase,
  Store,
  UserCheck,
  Home,
  HeartPulse,
  Layers,
  Baby,
  Edit2
} from 'lucide-react';
import {
  CitizenProfile,
  LanguageCode,
  DiscoveryMessage,
  CasteCategory,
  Gender,
  OccupationType,
  EducationLevel
} from '../types';
import {
  t,
  ALL_INDIAN_STATES_CANONICAL,
  getLocalizedState,
  getLocalizedGender,
  getLocalizedCategory,
  getLocalizedOccupation,
  getLocalizedEducation
} from '../i18n/languages';

interface RequirementDiscoveryProps {
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onCompleteProfile: (profile: CitizenProfile) => void;
  onCancel: () => void;
}

const POPULAR_STATES = [
  'All India',
  'Uttar Pradesh',
  'Maharashtra',
  'Bihar',
  'Madhya Pradesh',
  'Rajasthan',
  'Delhi (NCT)',
  'West Bengal',
  'Gujarat',
  'Karnataka',
  'Tamil Nadu',
  'Punjab',
  'Haryana',
  'Odisha'
];

interface QuickOption {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  value: any;
}

type QuestionId =
  | 'state'
  | 'persona'
  | 'support_type'
  | 'age_group'
  | 'income_range'
  | 'social_category'
  | 'gender'
  | 'education_level'
  | 'farming_details'
  | 'welfare_status';

const UNIFIED_OCCUPATIONS: OccupationType[] = [
  'student',
  'farmer',
  'small_marginal_farmer',
  'artisan_craftsman',
  'street_vendor',
  'salaried_private',
  'self_employed',
  'daily_wage_worker',
  'unemployed',
  'homemaker',
  'senior_citizen'
];

export const RequirementDiscovery: React.FC<RequirementDiscoveryProps> = ({
  currentLanguage,
  onCompleteProfile,
  onCancel
}) => {
  // Mode switcher: 'guided' (step-by-step tap), 'unified' (all-in-one form), 'express' (natural language AI)
  const [viewMode, setViewMode] = useState<'guided' | 'unified' | 'express'>('guided');

  // Shared profile data across all modes
  const [profile, setProfile] = useState<CitizenProfile>({
    state: 'Uttar Pradesh',
    casteCategory: 'OBC',
    annualFamilyIncome: 180000,
    age: 20,
    occupation: 'student',
    isStudent: true,
    educationLevel: 'undergraduate',
    currentCourse: t(currentLanguage, 'courseEng'),
    gender: 'male',
    hasDisability: false,
    hasBplOrRationCard: false
  });

  // Selected support categories (multiple choice)
  const [supportNeeds, setSupportNeeds] = useState<string[]>(['Education']);

  // Search filter for State selector
  const [stateSearch, setStateSearch] = useState('');

  // Auto-advance toggle for single-choice questions
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [advanceNotice, setAdvanceNotice] = useState<string | null>(null);

  // Exact mode toggles for numerical boundaries
  const [exactAgeMode, setExactAgeMode] = useState(false);
  const [exactIncomeMode, setExactIncomeMode] = useState(false);

  // "Other" custom text inputs
  const [otherInputs, setOtherInputs] = useState<Record<string, string>>({});

  // Guided Question Index
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const getExpressSamples = (lang: LanguageCode) => [
    t(lang, 'expressSample1'),
    t(lang, 'expressSample2'),
    t(lang, 'expressSample3'),
    t(lang, 'expressSample4')
  ];

  // Natural language chat state
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<DiscoveryMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: t(currentLanguage, 'expressWelcome'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedAnswers: getExpressSamples(currentLanguage)
    }
  ]);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);

  // Sync Express initial greeting when language changes before user sends a message
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            ...prev[0],
            text: t(currentLanguage, 'expressWelcome'),
            suggestedAnswers: getExpressSamples(currentLanguage)
          }
        ];
      }
      return prev;
    });
  }, [currentLanguage]);

  // Keep chat container scroll stable
  useEffect(() => {
    if (chatScrollContainerRef.current) {
      chatScrollContainerRef.current.scrollTop = chatScrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Handle profile updates safely
  const handleUpdateField = (fieldName: keyof CitizenProfile, value: any) => {
    setProfile(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  // Filtered states list for search (matches both canonical English and localized names)
  const filteredStates = useMemo(() => {
    if (!stateSearch.trim()) return [...ALL_INDIAN_STATES_CANONICAL];
    const q = stateSearch.toLowerCase().trim();
    return ALL_INDIAN_STATES_CANONICAL.filter(s => {
      const locName = getLocalizedState(s, currentLanguage).toLowerCase();
      return s.toLowerCase().includes(q) || locName.includes(q);
    });
  }, [stateSearch, currentLanguage]);

  // Adaptive Question Sequence based on previous answers
  const activeQuestions = useMemo(() => {
    const list: { id: QuestionId; title: string; subtitle: string; isOptional?: boolean }[] = [
      {
        id: 'state',
        title: t(currentLanguage, 'qStateTitle'),
        subtitle: t(currentLanguage, 'qStateSub')
      },
      {
        id: 'persona',
        title: t(currentLanguage, 'qPersonaTitle'),
        subtitle: t(currentLanguage, 'qPersonaSub')
      },
      {
        id: 'support_type',
        title: t(currentLanguage, 'qSupportTitle'),
        subtitle: t(currentLanguage, 'qSupportSub')
      },
      {
        id: 'age_group',
        title: t(currentLanguage, 'qAgeTitle'),
        subtitle: t(currentLanguage, 'qAgeSub')
      },
      {
        id: 'income_range',
        title: t(currentLanguage, 'qIncomeTitle'),
        subtitle: t(currentLanguage, 'qIncomeSub')
      },
      {
        id: 'social_category',
        title: t(currentLanguage, 'qCategoryTitle'),
        subtitle: t(currentLanguage, 'qCategorySub')
      },
      {
        id: 'gender',
        title: t(currentLanguage, 'qGenderTitle'),
        subtitle: t(currentLanguage, 'qGenderSub')
      }
    ];

    // Adaptive Question: Education details (for students or education support seekers)
    const isStudentOrEdu =
      profile.isStudent ||
      profile.occupation === 'student' ||
      supportNeeds.some(s => s.toLowerCase().includes('education') || s.toLowerCase().includes('scholarship'));

    if (isStudentOrEdu) {
      list.push({
        id: 'education_level',
        title: t(currentLanguage, 'qEduTitle'),
        subtitle: t(currentLanguage, 'qEduSub')
      });
    }

    // Adaptive Question: Farming details (for farmers or agriculture seekers)
    const isFarmerOrAgri =
      profile.occupation === 'farmer' ||
      profile.occupation === 'small_marginal_farmer' ||
      supportNeeds.some(s => s.toLowerCase().includes('agri') || s.toLowerCase().includes('farm'));

    if (isFarmerOrAgri) {
      list.push({
        id: 'farming_details',
        title: t(currentLanguage, 'qFarmTitle'),
        subtitle: t(currentLanguage, 'qFarmSub')
      });
    }

    // Adaptive Question: Special Welfare Status (Disability & Ration Card)
    list.push({
      id: 'welfare_status',
      title: t(currentLanguage, 'qWelfareTitle'),
      subtitle: t(currentLanguage, 'qWelfareSub')
    });

    return list;
  }, [profile.occupation, profile.isStudent, supportNeeds, currentLanguage]);

  // Ensure currentStepIndex stays within bounds when questions adapt
  const currentQuestion = activeQuestions[Math.min(currentStepIndex, activeQuestions.length - 1)];

  // Auto-advance helper with gentle timeout and visual feedback
  const triggerSingleChoiceSelect = (callback: () => void, optionLabel: string) => {
    callback();
    if (autoAdvance) {
      setAdvanceNotice(t(currentLanguage, 'selectedNotice', { label: optionLabel }));
      const timer = setTimeout(() => {
        setAdvanceNotice(null);
        if (currentStepIndex < activeQuestions.length - 1) {
          setCurrentStepIndex(prev => prev + 1);
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  };

  const handleNextStep = () => {
    if (currentStepIndex < activeQuestions.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      onCompleteProfile(profile);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleSkipQuestion = (fieldToClear?: keyof CitizenProfile) => {
    if (fieldToClear) {
      handleUpdateField(fieldToClear, undefined);
    }
    handleNextStep();
  };

  // Natural Language message handler
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: DiscoveryMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const historyContext = messages.map(m => ({ sender: m.sender, text: m.text }));
      const response = await fetch('/api/ai/extract-requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          currentProfile: profile,
          history: historyContext,
          language: currentLanguage
        })
      });

      if (!response.ok) {
        throw new Error('Extraction request failed');
      }

      const data = await response.json();
      const updatedProfile = data.extractedProfile || profile;
      setProfile(updatedProfile);

      const assistantMsg: DiscoveryMessage = {
        id: 'msg_ai_' + Date.now(),
        sender: 'assistant',
        text: t(currentLanguage, 'expressExtractedReply'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAnswers: [],
        extractedProfileSnapshot: updatedProfile
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Extraction error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Render individual Question Bodies for Guided Mode
  const renderQuestionBody = () => {
    if (!currentQuestion) return null;

    switch (currentQuestion.id) {
      // ----------------------------------------------------
      // Q1: State Selector (Searchable + Popular Quick Chips)
      // ----------------------------------------------------
      case 'state': {
        return (
          <div className="space-y-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={stateSearch}
                onChange={e => setStateSearch(e.target.value)}
                placeholder={t(currentLanguage, 'qStateSearchPlaceholder')}
                className="w-full pl-9 pr-14 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 text-slate-900"
              />
              {stateSearch && (
                <button
                  type="button"
                  onClick={() => setStateSearch('')}
                  className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  {t(currentLanguage, 'clear')}
                </button>
              )}
            </div>

            {/* Popular State Chips */}
            {!stateSearch && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex flex-wrap items-center justify-between gap-1">
                  <span>{t(currentLanguage, 'qStatePopularHeader')}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    {t(currentLanguage, 'qStateSearchHint')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_STATES.map(st => {
                    const isSelected = profile.state === st;
                    const locState = getLocalizedState(st, currentLanguage);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          triggerSingleChoiceSelect(() => handleUpdateField('state', st), locState)
                        }
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1.5 ${
                          isSelected
                            ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-700 ring-offset-1'
                            : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-emerald-400 shadow-2xs'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        <span>{locState}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filtered State List / Dropdown Table */}
            {stateSearch && (
              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-50 space-y-1">
                {filteredStates.length > 0 ? (
                  filteredStates.map(st => {
                    const isSelected = profile.state === st;
                    const locState = getLocalizedState(st, currentLanguage);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          triggerSingleChoiceSelect(() => handleUpdateField('state', st), locState);
                          setStateSearch('');
                        }}
                        className={`w-full min-h-[42px] text-left px-3 py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-700 text-white font-bold'
                            : 'bg-white hover:bg-emerald-50 text-slate-800 border border-slate-100'
                        }`}
                      >
                        <span>{locState}</span>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500">
                    {t(currentLanguage, 'qStateNotFound', { query: stateSearch })}
                  </div>
                )}
              </div>
            )}

            {/* Selected feedback card */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {t(currentLanguage, 'qStateCurrentDomicile')}{' '}
                  <strong className="font-extrabold text-emerald-900">
                    {getLocalizedState(profile.state || 'All India', currentLanguage)}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleUpdateField('state', 'All India')}
                className="text-[11px] underline font-bold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                {t(currentLanguage, 'qStateSetAllIndia')}
              </button>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------
      // Q2: What best describes you? (Occupation / Persona)
      // ----------------------------------------------------
      case 'persona': {
        const personas: QuickOption[] = [
          {
            id: 'student',
            label: t(currentLanguage, 'optStudent'),
            description: t(currentLanguage, 'optStudentDesc'),
            icon: <GraduationCap className="w-5 h-5 text-blue-600" />,
            value: { occupation: 'student', isStudent: true }
          },
          {
            id: 'farmer',
            label: t(currentLanguage, 'optFarmer'),
            description: t(currentLanguage, 'optFarmerDesc'),
            icon: <Tractor className="w-5 h-5 text-emerald-600" />,
            value: { occupation: 'farmer', isStudent: false }
          },
          {
            id: 'artisan_craftsman',
            label: t(currentLanguage, 'optArtisan'),
            description: t(currentLanguage, 'optArtisanDesc'),
            icon: <Briefcase className="w-5 h-5 text-amber-600" />,
            value: { occupation: 'artisan_craftsman', isStudent: false }
          },
          {
            id: 'street_vendor',
            label: t(currentLanguage, 'optVendor'),
            description: t(currentLanguage, 'optVendorDesc'),
            icon: <Store className="w-5 h-5 text-purple-600" />,
            value: { occupation: 'street_vendor', isStudent: false }
          },
          {
            id: 'employed',
            label: t(currentLanguage, 'optEmployed'),
            description: t(currentLanguage, 'optEmployedDesc'),
            icon: <Briefcase className="w-5 h-5 text-slate-600" />,
            value: { occupation: 'salaried_private', isStudent: false }
          },
          {
            id: 'business',
            label: t(currentLanguage, 'optBusiness'),
            description: t(currentLanguage, 'optBusinessDesc'),
            icon: <Store className="w-5 h-5 text-indigo-600" />,
            value: { occupation: 'self_employed', isStudent: false }
          },
          {
            id: 'daily_wage',
            label: t(currentLanguage, 'optDailyWage'),
            description: t(currentLanguage, 'optDailyWageDesc'),
            icon: <Users className="w-5 h-5 text-[#0F2942]" />,
            value: { occupation: 'daily_wage_worker', isStudent: false }
          },
          {
            id: 'unemployed',
            label: t(currentLanguage, 'optUnemployed'),
            description: t(currentLanguage, 'optUnemployedDesc'),
            icon: <UserCheck className="w-5 h-5 text-red-600" />,
            value: { occupation: 'unemployed', isStudent: false }
          },
          {
            id: 'homemaker',
            label: t(currentLanguage, 'optHomemaker'),
            description: t(currentLanguage, 'optHomemakerDesc'),
            icon: <Home className="w-5 h-5 text-pink-600" />,
            value: { occupation: 'homemaker', isStudent: false }
          },
          {
            id: 'senior_citizen',
            label: t(currentLanguage, 'optSenior'),
            description: t(currentLanguage, 'optSeniorDesc'),
            icon: <HeartPulse className="w-5 h-5 text-teal-600" />,
            value: { occupation: 'senior_citizen', age: Math.max(profile.age || 65, 65), isStudent: false }
          }
        ];

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {personas.map(item => {
                const isSelected = profile.occupation === item.value.occupation;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      triggerSingleChoiceSelect(() => {
                        handleUpdateField('occupation', item.value.occupation);
                        if (item.value.isStudent !== undefined) {
                          handleUpdateField('isStudent', item.value.isStudent);
                        }
                        if (item.value.age !== undefined) {
                          handleUpdateField('age', item.value.age);
                        }
                      }, item.label)
                    }
                    className={`min-h-[58px] p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start space-x-3 ${
                      isSelected
                        ? 'bg-emerald-50/90 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-slate-100 shrink-0">{item.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs sm:text-sm text-[#0F2942] truncate">
                          {item.label}
                        </span>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{item.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Other Persona Option */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  handleUpdateField('occupation', 'other' as any);
                }}
                className={`w-full min-h-[44px] p-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer flex items-center justify-between ${
                  profile.occupation === 'other'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <span>{t(currentLanguage, 'qPersonaOtherBtn')}</span>
                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profile.occupation === 'other' && (
                <div className="mt-2">
                  <input
                    type="text"
                    value={otherInputs.occupation || ''}
                    onChange={e => {
                      setOtherInputs(prev => ({ ...prev, occupation: e.target.value }));
                    }}
                    placeholder={t(currentLanguage, 'qPersonaOtherPlaceholder')}
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 text-slate-900"
                  />
                </div>
              )}
            </div>
          </div>
        );
      }

      // ----------------------------------------------------
      // Q3: Support Type Needed (Multiple Choice Chips)
      // ----------------------------------------------------
      case 'support_type': {
        const supportCategories = [
          {
            id: 'Education',
            label: t(currentLanguage, 'supEdu'),
            icon: <GraduationCap className="w-4 h-4 text-blue-600" />,
            desc: t(currentLanguage, 'supEduDesc')
          },
          {
            id: 'Agriculture',
            label: t(currentLanguage, 'supAgri'),
            icon: <Tractor className="w-4 h-4 text-emerald-600" />,
            desc: t(currentLanguage, 'supAgriDesc')
          },
          {
            id: 'Healthcare',
            label: t(currentLanguage, 'supHealth'),
            icon: <HeartPulse className="w-4 h-4 text-rose-600" />,
            desc: t(currentLanguage, 'supHealthDesc')
          },
          {
            id: 'Housing',
            label: t(currentLanguage, 'supHousing'),
            icon: <Home className="w-4 h-4 text-amber-600" />,
            desc: t(currentLanguage, 'supHousingDesc')
          },
          {
            id: 'Business',
            label: t(currentLanguage, 'supBusiness'),
            desc: t(currentLanguage, 'supBusinessDesc'),
            icon: <Store className="w-4 h-4 text-purple-600" />
          },
          {
            id: 'Financial',
            label: t(currentLanguage, 'supFinancial'),
            icon: <IndianRupee className="w-4 h-4 text-teal-600" />,
            desc: t(currentLanguage, 'supFinancialDesc')
          },
          {
            id: 'WomenChild',
            label: t(currentLanguage, 'supWomenChild'),
            icon: <Baby className="w-4 h-4 text-pink-600" />,
            desc: t(currentLanguage, 'supWomenChildDesc')
          }
        ];

        const toggleSupport = (id: string) => {
          setSupportNeeds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
        };

        const selectAll = () => {
          setSupportNeeds(supportCategories.map(c => c.id));
        };

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>{t(currentLanguage, 'qSupportMultiHint')}</span>
              <button
                type="button"
                onClick={selectAll}
                className="text-emerald-700 font-bold hover:underline cursor-pointer"
              >
                {t(currentLanguage, 'selectAll')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {supportCategories.map(cat => {
                const isSelected = supportNeeds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleSupport(cat.id)}
                    className={`min-h-[58px] p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start space-x-3 ${
                      isSelected
                        ? 'bg-emerald-50/90 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-slate-100 shrink-0">{cat.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs sm:text-sm text-[#0F2942] truncate">
                          {cat.label}
                        </span>
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                            isSelected
                              ? 'bg-emerald-700 border-emerald-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{cat.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Clear Continue Button for Multiple Choice */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-600 font-medium">
                {supportNeeds.length === 0
                  ? t(currentLanguage, 'qSupportNoneSelected')
                  : t(currentLanguage, 'qSupportCountSelected', { count: supportNeeds.length })}
              </span>
              <button
                type="button"
                onClick={handleNextStep}
                className="min-h-[40px] px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg shadow-2xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <span>{t(currentLanguage, 'continueBtn')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------
      // Q4: Age Group (with Exact Age precision toggle)
      // ----------------------------------------------------
      case 'age_group': {
        const ageRanges = [
          {
            id: 'under_18',
            label: t(currentLanguage, 'ageUnder18'),
            typicalAge: 16,
            desc: t(currentLanguage, 'ageUnder18Desc')
          },
          {
            id: '18_25',
            label: t(currentLanguage, 'age18_25'),
            typicalAge: 20,
            desc: t(currentLanguage, 'age18_25Desc')
          },
          {
            id: '26_40',
            label: t(currentLanguage, 'age26_40'),
            typicalAge: 32,
            desc: t(currentLanguage, 'age26_40Desc')
          },
          {
            id: '41_59',
            label: t(currentLanguage, 'age41_59'),
            typicalAge: 48,
            desc: t(currentLanguage, 'age41_59Desc')
          },
          {
            id: '60_above',
            label: t(currentLanguage, 'age60Plus'),
            typicalAge: 68,
            desc: t(currentLanguage, 'age60PlusDesc')
          }
        ];

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-600">{t(currentLanguage, 'qAgeTapHint')}</span>
              <button
                type="button"
                onClick={() => setExactAgeMode(!exactAgeMode)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center space-x-1 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>
                  {exactAgeMode
                    ? t(currentLanguage, 'qAgeUseButtons')
                    : t(currentLanguage, 'qAgeEnterExact')}
                </span>
              </button>
            </div>

            {!exactAgeMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ageRanges.map(item => {
                  const currentAge = profile.age ?? 20;
                  const isSelected =
                    item.id === 'under_18'
                      ? currentAge < 18
                      : item.id === '18_25'
                      ? currentAge >= 18 && currentAge <= 25
                      : item.id === '26_40'
                      ? currentAge >= 26 && currentAge <= 40
                      : item.id === '41_59'
                      ? currentAge >= 41 && currentAge <= 59
                      : currentAge >= 60;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        triggerSingleChoiceSelect(() => handleUpdateField('age', item.typicalAge), item.label)
                      }
                      className={`min-h-[58px] p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between ${
                        isSelected
                          ? 'bg-emerald-50/95 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-[#0F2942] text-sm">{item.label}</div>
                        <p className="text-[11px] text-slate-500 mt-1">{item.desc}</p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Exact Age Slider & Numeric Box */
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-800">
                    {t(currentLanguage, 'qAgeExactLabel')}
                  </label>
                  <span className="text-base font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 tabular-nums">
                    {profile.age || 20} {t(currentLanguage, 'yearsUnit')}
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={profile.age || 20}
                  onChange={e => handleUpdateField('age', parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-700 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{t(currentLanguage, 'qAgeChildTick')}</span>
                  <span>{t(currentLanguage, 'qAgeAdultTick')}</span>
                  <span>{t(currentLanguage, 'qAgeSeniorTick')}</span>
                  <span>{t(currentLanguage, 'qAgeMaxTick')}</span>
                </div>
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="min-h-[40px] px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg shadow-2xs flex items-center space-x-1 cursor-pointer"
                  >
                    <span>{t(currentLanguage, 'qAgeConfirm')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      }

      // ----------------------------------------------------
      // Q5: Income Range (with Exact Boundary Precision)
      // ----------------------------------------------------
      case 'income_range': {
        const incomeBrackets = [
          {
            id: 'below_1_5l',
            label: t(currentLanguage, 'incBelow1_5L'),
            typicalValue: 120000,
            desc: t(currentLanguage, 'incBelow1_5LDesc')
          },
          {
            id: '1_5l_to_2_5l',
            label: t(currentLanguage, 'inc1_5_2_5L'),
            typicalValue: 200000,
            desc: t(currentLanguage, 'inc1_5_2_5LDesc')
          },
          {
            id: '2_5l_to_3_5l',
            label: t(currentLanguage, 'inc2_5_3_5L'),
            typicalValue: 300000,
            desc: t(currentLanguage, 'inc2_5_3_5LDesc')
          },
          {
            id: '3_5l_to_8l',
            label: t(currentLanguage, 'inc3_5_8L'),
            typicalValue: 600000,
            desc: t(currentLanguage, 'inc3_5_8LDesc')
          },
          {
            id: 'above_8l',
            label: t(currentLanguage, 'incAbove8L'),
            typicalValue: 1000000,
            desc: t(currentLanguage, 'incAbove8LDesc')
          }
        ];

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-600">{t(currentLanguage, 'qIncomeTapHint')}</span>
              <button
                type="button"
                onClick={() => setExactIncomeMode(!exactIncomeMode)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center space-x-1 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>
                  {exactIncomeMode
                    ? t(currentLanguage, 'qAgeUseButtons')
                    : t(currentLanguage, 'qIncomeEnterExact')}
                </span>
              </button>
            </div>

            {!exactIncomeMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {incomeBrackets.map(bracket => {
                  const currentInc = profile.annualFamilyIncome ?? 180000;
                  const isSelected =
                    bracket.id === 'below_1_5l'
                      ? currentInc < 150000
                      : bracket.id === '1_5l_to_2_5l'
                      ? currentInc >= 150000 && currentInc <= 250000
                      : bracket.id === '2_5l_to_3_5l'
                      ? currentInc > 250000 && currentInc <= 350000
                      : bracket.id === '3_5l_to_8l'
                      ? currentInc > 350000 && currentInc <= 800000
                      : currentInc > 800000;

                  return (
                    <button
                      key={bracket.id}
                      type="button"
                      onClick={() =>
                        triggerSingleChoiceSelect(
                          () => handleUpdateField('annualFamilyIncome', bracket.typicalValue),
                          bracket.label
                        )
                      }
                      className={`min-h-[58px] p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between ${
                        isSelected
                          ? 'bg-emerald-50/95 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-[#0F2942] text-sm flex items-center space-x-1 tabular-nums">
                          <IndianRupee className="w-3.5 h-3.5 text-slate-600" />
                          <span>{bracket.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">{bracket.desc}</p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-800">
                    {t(currentLanguage, 'qIncomeExactLabel')}
                  </label>
                  <span className="text-base font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 tabular-nums">
                    ₹{(profile.annualFamilyIncome || 180000).toLocaleString('en-IN')} {t(currentLanguage, 'perYear')}
                  </span>
                </div>
                <input
                  type="range"
                  min="30000"
                  max="1200000"
                  step="10000"
                  value={profile.annualFamilyIncome || 180000}
                  onChange={e => handleUpdateField('annualFamilyIncome', parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-700 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { l: t(currentLanguage, 'incPreset1_2'), v: 120000 },
                    { l: t(currentLanguage, 'incPreset1_8'), v: 180000 },
                    { l: t(currentLanguage, 'incPreset2_5'), v: 250000 },
                    { l: t(currentLanguage, 'incPreset3_5'), v: 350000 },
                    { l: t(currentLanguage, 'incPreset8_0'), v: 800000 }
                  ].map(b => (
                    <button
                      key={b.v}
                      type="button"
                      onClick={() => handleUpdateField('annualFamilyIncome', b.v)}
                      className="min-h-[36px] px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg border border-slate-200 font-medium cursor-pointer tabular-nums"
                    >
                      {b.l}
                    </button>
                  ))}
                </div>
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="min-h-[40px] px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg shadow-2xs flex items-center space-x-1 cursor-pointer"
                  >
                    <span>{t(currentLanguage, 'qIncomeConfirm')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      }

      // ----------------------------------------------------
      // Q6: Social Category (Caste / Community)
      // ----------------------------------------------------
      case 'social_category': {
        const categories: { code: CasteCategory; label: string; desc: string }[] = [
          {
            code: 'OBC',
            label: t(currentLanguage, 'catOBC'),
            desc: t(currentLanguage, 'catOBCDesc')
          },
          {
            code: 'SC',
            label: t(currentLanguage, 'catSC'),
            desc: t(currentLanguage, 'catSCDesc')
          },
          {
            code: 'ST',
            label: t(currentLanguage, 'catST'),
            desc: t(currentLanguage, 'catSTDesc')
          },
          {
            code: 'EWS',
            label: t(currentLanguage, 'catEWS'),
            desc: t(currentLanguage, 'catEWSDesc')
          },
          {
            code: 'General',
            label: t(currentLanguage, 'catGeneral'),
            desc: t(currentLanguage, 'catGeneralDesc')
          },
          {
            code: 'Minority',
            label: t(currentLanguage, 'catMinority'),
            desc: t(currentLanguage, 'catMinorityDesc')
          }
        ];

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {categories.map(cat => {
                const isSelected = profile.casteCategory === cat.code;
                return (
                  <button
                    key={cat.code}
                    type="button"
                    onClick={() =>
                      triggerSingleChoiceSelect(() => handleUpdateField('casteCategory', cat.code), cat.label)
                    }
                    className={`min-h-[58px] p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between ${
                      isSelected
                        ? 'bg-emerald-50/95 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[#0F2942] text-sm">{cat.label}</div>
                      <p className="text-[11px] text-slate-500 mt-1">{cat.desc}</p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      // ----------------------------------------------------
      // Q7: Gender
      // ----------------------------------------------------
      case 'gender': {
        const genders: { code: Gender; label: string; icon: string }[] = [
          { code: 'male', label: t(currentLanguage, 'genderMale'), icon: '👨' },
          { code: 'female', label: t(currentLanguage, 'genderFemaleNote'), icon: '👩' },
          { code: 'transgender', label: t(currentLanguage, 'genderTransgender'), icon: '⚧' }
        ];

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {genders.map(g => {
                const isSelected = profile.gender === g.code;
                return (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() =>
                      triggerSingleChoiceSelect(() => handleUpdateField('gender', g.code), g.label)
                    }
                    className={`min-h-[58px] p-4 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <span className="text-2xl">{g.icon}</span>
                    <span className="font-bold text-[#0F2942] text-sm">{g.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      // ----------------------------------------------------
      // Q8 (Adaptive): Education Level (if Student or Edu)
      // ----------------------------------------------------
      case 'education_level': {
        const eduLevels: { code: EducationLevel; label: string }[] = [
          { code: 'below_10th', label: t(currentLanguage, 'eduBelow10') },
          { code: '10th_pass', label: t(currentLanguage, 'edu10') },
          { code: '12th_pass', label: t(currentLanguage, 'edu12') },
          { code: 'diploma', label: t(currentLanguage, 'eduDiploma') },
          { code: 'undergraduate', label: t(currentLanguage, 'eduUG') },
          { code: 'postgraduate', label: t(currentLanguage, 'eduPG') },
          { code: 'phd', label: t(currentLanguage, 'eduPhd') }
        ];

        const quickCourses = [
          t(currentLanguage, 'courseEng'),
          t(currentLanguage, 'courseMed'),
          t(currentLanguage, 'coursePoly'),
          t(currentLanguage, 'courseGen'),
          t(currentLanguage, 'courseSchool')
        ];

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {eduLevels.map(lvl => {
                const isSelected = profile.educationLevel === lvl.code;
                return (
                  <button
                    key={lvl.code}
                    type="button"
                    onClick={() =>
                      triggerSingleChoiceSelect(() => handleUpdateField('educationLevel', lvl.code), lvl.label)
                    }
                    className={`min-h-[50px] p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="font-bold text-[#0F2942] text-xs sm:text-sm">{lvl.label}</div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Current Course quick pills */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t(currentLanguage, 'qEduCourseLabel')}
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {quickCourses.map(crs => (
                  <button
                    key={crs}
                    type="button"
                    onClick={() => handleUpdateField('currentCourse', crs)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                      profile.currentCourse === crs
                        ? 'bg-emerald-700 text-white font-bold'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {crs}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={profile.currentCourse || ''}
                onChange={e => handleUpdateField('currentCourse', e.target.value)}
                placeholder={t(currentLanguage, 'qEduCoursePlaceholder')}
                className="w-full min-h-[40px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
              />
            </div>
          </div>
        );
      }

      // ----------------------------------------------------
      // Q9 (Adaptive): Farming Details (if Farmer)
      // ----------------------------------------------------
      case 'farming_details': {
        const landTiers = [
          {
            label: t(currentLanguage, 'landLandless'),
            acres: 0,
            desc: t(currentLanguage, 'landLandlessDesc')
          },
          {
            label: t(currentLanguage, 'landMarginal'),
            acres: 1.5,
            desc: t(currentLanguage, 'landMarginalDesc')
          },
          {
            label: t(currentLanguage, 'landSmall'),
            acres: 3.5,
            desc: t(currentLanguage, 'landSmallDesc')
          },
          {
            label: t(currentLanguage, 'landLarge'),
            acres: 7.0,
            desc: t(currentLanguage, 'landLargeDesc')
          }
        ];

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {landTiers.map(tier => {
                const isSelected = profile.landHoldingAcres === tier.acres;
                return (
                  <button
                    key={tier.acres}
                    type="button"
                    onClick={() =>
                      triggerSingleChoiceSelect(
                        () => handleUpdateField('landHoldingAcres', tier.acres),
                        tier.label
                      )
                    }
                    className={`min-h-[58px] p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600/25 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[#0F2942] text-xs sm:text-sm">{tier.label}</div>
                      <p className="text-[11px] text-slate-500 mt-1">{tier.desc}</p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      // ----------------------------------------------------
      // Q10: Special Welfare Status (Disability & Ration Card)
      // ----------------------------------------------------
      case 'welfare_status': {
        return (
          <div className="space-y-4">
            {/* Disability Yes/No Dual Prominent Buttons */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="font-bold text-[#0F2942] text-xs sm:text-sm mb-1">
                {t(currentLanguage, 'qWelfarePwdQuestion')}
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                {t(currentLanguage, 'qWelfarePwdDesc')}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleUpdateField('hasDisability', true)}
                  className={`min-h-[48px] py-2.5 px-3 sm:px-4 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                    profile.hasDisability
                      ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                  }`}
                >
                  {profile.hasDisability && <Check className="w-4 h-4 text-white stroke-[3] shrink-0" />}
                  <span>{t(currentLanguage, 'qWelfarePwdYes')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateField('hasDisability', false)}
                  className={`min-h-[48px] py-2.5 px-3 sm:px-4 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                    !profile.hasDisability
                      ? 'bg-[#0F2942] text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                  }`}
                >
                  {!profile.hasDisability && <Check className="w-4 h-4 text-white stroke-[3] shrink-0" />}
                  <span>{t(currentLanguage, 'qWelfarePwdNo')}</span>
                </button>
              </div>
            </div>

            {/* Ration Card Yes/No Dual Prominent Buttons */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="font-bold text-[#0F2942] text-xs sm:text-sm mb-1">
                {t(currentLanguage, 'qWelfareRationQuestion')}
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                {t(currentLanguage, 'qWelfareRationDesc')}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleUpdateField('hasBplOrRationCard', true);
                    handleUpdateField('rationCardType', 'BPL');
                  }}
                  className={`min-h-[48px] py-2.5 px-3 sm:px-4 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                    profile.hasBplOrRationCard
                      ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                  }`}
                >
                  {profile.hasBplOrRationCard && <Check className="w-4 h-4 text-white stroke-[3] shrink-0" />}
                  <span>{t(currentLanguage, 'qWelfareRationYes')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleUpdateField('hasBplOrRationCard', false);
                    handleUpdateField('rationCardType', 'None');
                  }}
                  className={`min-h-[48px] py-2.5 px-3 sm:px-4 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                    !profile.hasBplOrRationCard
                      ? 'bg-[#0F2942] text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                  }`}
                >
                  {!profile.hasBplOrRationCard && <Check className="w-4 h-4 text-white stroke-[3] shrink-0" />}
                  <span>{t(currentLanguage, 'qWelfareRationNo')}</span>
                </button>
              </div>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  const progressPercent = Math.round(((currentStepIndex + 1) / activeQuestions.length) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
      {/* Top Header & Relocation Prev / Next Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-5 border-b border-slate-200 gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
              {t(currentLanguage, 'quizBadgeHeader')}
            </span>
            <span className="text-xs text-slate-500 hidden sm:inline">
              {t(currentLanguage, 'quizHeaderSub')}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F2942] mt-1.5">
            {t(currentLanguage, 'specifyDetails')}
          </h2>
        </div>

        {/* Prev / Next relocation buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#0F2942] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex items-center space-x-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(currentLanguage, 'prevHome')}</span>
          </button>
          <button
            type="button"
            onClick={() => onCompleteProfile(profile)}
            className="flex-1 sm:flex-initial min-h-[40px] px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-2xs transition-colors flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>{t(currentLanguage, 'nextMatchSchemes')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs: Guided Tap vs Quick Form vs Natural Language Express */}
      <div className="flex items-center justify-between bg-slate-100 p-1.5 rounded-xl border border-slate-200 mb-6 gap-2">
        <div className="flex items-center space-x-1 overflow-x-auto w-full md:w-auto">
          <button
            type="button"
            onClick={() => setViewMode('guided')}
            className={`min-h-[40px] px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              viewMode === 'guided'
                ? 'bg-white text-[#0F2942] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-700" />
            <span>{t(currentLanguage, 'modeGuided')}</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
              {t(currentLanguage, 'modeFastBadge')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('unified')}
            className={`min-h-[40px] px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              viewMode === 'unified'
                ? 'bg-white text-[#0F2942] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <FileCheck2 className="w-4 h-4 text-emerald-700" />
            <span>{t(currentLanguage, 'modeQuickForm')}</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('express')}
            className={`min-h-[40px] px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              viewMode === 'express'
                ? 'bg-white text-[#0F2942] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <MessageSquareText className="w-4 h-4 text-[#0F2942]" />
            <span>{t(currentLanguage, 'modeExpress')}</span>
          </button>
        </div>

        {/* Auto-advance toggle for guided mode */}
        {viewMode === 'guided' && (
          <div className="hidden md:flex items-center space-x-2 pr-2 shrink-0">
            <span className="text-[11px] text-slate-600 font-medium">
              {t(currentLanguage, 'autoAdvanceLabel')}
            </span>
            <button
              type="button"
              onClick={() => setAutoAdvance(!autoAdvance)}
              aria-label={t(currentLanguage, 'autoAdvanceLabel')}
              className={`w-9 h-5 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                autoAdvance ? 'bg-emerald-700' : 'bg-slate-300'
              }`}
            >
              <div
                className={`bg-white w-3.5 h-3.5 rounded-full shadow-md transform transition-transform ${
                  autoAdvance ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}
      </div>

      {/* VIEW 1: GUIDED TAP QUESTIONNAIRE (PRIMARY EXPERIENCE) */}
      {viewMode === 'guided' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Card (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between min-h-[440px] lg:min-h-[560px]">
            {/* Top Progress & Step Indicator */}
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#0F2942] tabular-nums">
                  {t(currentLanguage, 'questionProgress', {
                    current: currentStepIndex + 1,
                    total: activeQuestions.length
                  })}
                </span>
                <span className="font-bold text-emerald-800 text-[11px] tabular-nums">
                  {t(currentLanguage, 'percentCompleted', { percent: progressPercent })}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-700 h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Current Question Title */}
              <div className="mt-4">
                <h3 className="text-base sm:text-xl font-extrabold text-[#0F2942] leading-snug">
                  {currentQuestion?.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1">{currentQuestion?.subtitle}</p>
              </div>
            </div>

            {/* Question Interactive Body */}
            <div className="p-4 sm:p-6 flex-1 bg-white relative">
              {advanceNotice && (
                <div className="mb-3 inline-flex sm:mb-0 sm:absolute sm:top-2 sm:right-4 z-10 bg-emerald-700 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm items-center space-x-1">
                  <Check className="w-3 h-3" />
                  <span>{advanceNotice}</span>
                </div>
              )}
              {renderQuestionBody()}
            </div>

            {/* Bottom Actions: Back, Skip, Next / Match */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={currentStepIndex === 0}
                className="min-h-[44px] px-4 py-2 border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer flex items-center space-x-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t(currentLanguage, 'back')}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSkipQuestion()}
                  className="min-h-[44px] px-3.5 py-2 text-xs text-slate-600 hover:text-slate-900 font-semibold rounded-xl hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  {t(currentLanguage, 'skipNotSure')}
                </button>

                {currentStepIndex < activeQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="min-h-[44px] px-5 py-2 bg-[#0F2942] hover:bg-[#163B5E] text-white font-bold text-xs sm:text-sm rounded-xl shadow-2xs flex items-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <span>{t(currentLanguage, 'nextBtn')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCompleteProfile(profile)}
                    className="min-h-[44px] px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <span>{t(currentLanguage, 'matchAllSchemes')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Summary Sidebar (4 cols) - Live Criteria Overview */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <UserCheck className="w-4 h-4 text-emerald-700" />
                  <h4 className="font-bold text-[#0F2942] text-sm">
                    {t(currentLanguage, 'liveProfileTitle')}
                  </h4>
                </div>
                <span className="text-[11px] text-emerald-800 font-semibold">
                  {t(currentLanguage, 'synchronizedBadge')}
                </span>
              </div>

              <p className="text-[11px] text-slate-500 mt-2 mb-4">
                {t(currentLanguage, 'liveProfileDesc')}
              </p>

              <div className="divide-y divide-slate-100 text-xs border-y border-slate-100">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 font-medium">{t(currentLanguage, 'labelStateDomicile')}</span>
                  <span className="font-bold text-emerald-800 text-right">
                    {getLocalizedState(profile.state || 'All India', currentLanguage)}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 font-medium">{t(currentLanguage, 'labelOccupationStatus')}</span>
                  <span className="font-bold text-[#0F2942] text-right">
                    {getLocalizedOccupation(profile.occupation || 'student', currentLanguage)}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 font-medium">{t(currentLanguage, 'labelAge')}</span>
                  <span className="font-bold text-[#0F2942] tabular-nums">
                    {profile.age || 20} {t(currentLanguage, 'yearsUnit')}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 font-medium">{t(currentLanguage, 'labelFamilyIncome')}</span>
                  <span className="font-bold text-[#0F2942] tabular-nums">
                    ₹{(profile.annualFamilyIncome || 180000).toLocaleString('en-IN')} {t(currentLanguage, 'perYrShort')}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 font-medium">{t(currentLanguage, 'labelSocialCategory')}</span>
                  <span className="font-bold text-[#0F2942] text-right">
                    {getLocalizedCategory(profile.casteCategory || 'OBC', currentLanguage)}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 font-medium">{t(currentLanguage, 'labelGender')}</span>
                  <span className="font-bold text-[#0F2942] text-right">
                    {getLocalizedGender(profile.gender || 'male', currentLanguage)}
                  </span>
                </div>

                {profile.isStudent && (
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-600 font-medium">{t(currentLanguage, 'labelCourse')}</span>
                    <span className="font-bold text-[#0F2942] text-right">
                      {profile.currentCourse || getLocalizedEducation(profile.educationLevel || 'undergraduate', currentLanguage)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-5 mt-4 space-y-2">
              <button
                type="button"
                onClick={() => onCompleteProfile(profile)}
                className="w-full min-h-[44px] py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-2xs transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <span>{t(currentLanguage, 'evaluateEligibilityNow')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('unified')}
                className="w-full min-h-[40px] py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {t(currentLanguage, 'switchAllInOne')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: QUICK MODE (ALL-IN-ONE FORM) */}
      {viewMode === 'unified' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h3 className="font-bold text-[#0F2942] text-lg">
                {t(currentLanguage, 'unifiedTitle')}
              </h3>
              <p className="text-xs text-slate-500">
                {t(currentLanguage, 'unifiedSub')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCompleteProfile(profile)}
              className="min-h-[42px] px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center justify-center space-x-1.5 cursor-pointer shrink-0"
            >
              <span>{t(currentLanguage, 'matchSchemesBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            {/* 1. Domicile State */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-800 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                <span>{t(currentLanguage, 'labelStateDomicile').replace(/:$/, '')}</span>
              </label>
              <select
                value={profile.state || 'Uttar Pradesh'}
                onChange={e => handleUpdateField('state', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs cursor-pointer text-slate-900"
              >
                {ALL_INDIAN_STATES_CANONICAL.map(s => (
                  <option key={s} value={s}>
                    {getLocalizedState(s, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Occupation */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-800 flex items-center space-x-1">
                <Briefcase className="w-3.5 h-3.5 text-emerald-700" />
                <span>{t(currentLanguage, 'labelOccupationStatus').replace(/:$/, '')}</span>
              </label>
              <select
                value={profile.occupation || 'student'}
                onChange={e => {
                  const val = e.target.value as OccupationType;
                  handleUpdateField('occupation', val);
                  handleUpdateField('isStudent', val === 'student');
                }}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs cursor-pointer text-slate-900"
              >
                {UNIFIED_OCCUPATIONS.map(occ => (
                  <option key={occ} value={occ}>
                    {getLocalizedOccupation(occ, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Social Category */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-800 flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-emerald-700" />
                <span>{t(currentLanguage, 'labelSocialCategory').replace(/:$/, '')}</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {(['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'] as CasteCategory[]).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleUpdateField('casteCategory', cat)}
                    className={`min-h-[36px] py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-center cursor-pointer leading-tight ${
                      profile.casteCategory === cat
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {getLocalizedCategory(cat, currentLanguage)}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Family Income */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-800 flex items-center justify-between">
                <span>{t(currentLanguage, 'labelFamilyIncome').replace(/:$/, '')}</span>
                <span className="text-emerald-700 font-extrabold tabular-nums">
                  ₹{(profile.annualFamilyIncome || 180000).toLocaleString('en-IN')}
                </span>
              </label>
              <input
                type="range"
                min="30000"
                max="1200000"
                step="10000"
                value={profile.annualFamilyIncome || 180000}
                onChange={e => handleUpdateField('annualFamilyIncome', parseInt(e.target.value, 10))}
                className="w-full accent-emerald-700 cursor-pointer"
              />
            </div>

            {/* 5. Age */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-800 flex items-center justify-between">
                <span>{t(currentLanguage, 'labelAge').replace(/:$/, '')}</span>
                <span className="text-emerald-700 font-extrabold tabular-nums">
                  {profile.age || 20} {t(currentLanguage, 'yearsUnit')}
                </span>
              </label>
              <input
                type="range"
                min="5"
                max="95"
                value={profile.age || 20}
                onChange={e => handleUpdateField('age', parseInt(e.target.value, 10))}
                className="w-full accent-emerald-700 cursor-pointer"
              />
            </div>

            {/* 6. Gender */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-800">
                {t(currentLanguage, 'labelGender').replace(/:$/, '')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['male', 'female', 'transgender'] as Gender[]).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleUpdateField('gender', g)}
                    className={`min-h-[36px] py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer leading-tight ${
                      profile.gender === g
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {getLocalizedGender(g, currentLanguage)}
                  </button>
                ))}
              </div>
            </div>

            {/* 7. Special Indicators */}
            <div className="md:col-span-2 lg:col-span-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center space-x-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(profile.hasDisability)}
                  onChange={e => handleUpdateField('hasDisability', e.target.checked)}
                  className="w-4 h-4 text-emerald-700 rounded border-slate-300"
                />
                <span className="font-semibold text-slate-800">
                  {t(currentLanguage, 'unifiedPwdCheck')}
                </span>
              </label>

              <label className="flex items-center space-x-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(profile.hasBplOrRationCard)}
                  onChange={e => {
                    handleUpdateField('hasBplOrRationCard', e.target.checked);
                    handleUpdateField('rationCardType', e.target.checked ? 'BPL' : 'None');
                  }}
                  className="w-4 h-4 text-emerald-700 rounded border-slate-300"
                />
                <span className="font-semibold text-slate-800">
                  {t(currentLanguage, 'unifiedRationCheck')}
                </span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="button"
              onClick={() => onCompleteProfile(profile)}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <span>{t(currentLanguage, 'matchAllGovtSchemes')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* VIEW 3: EXPRESS IN WORDS (NATURAL LANGUAGE AI CONVERSATION) */}
      {viewMode === 'express' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs h-[520px] sm:h-[580px] flex flex-col overflow-hidden">
          <div className="p-3.5 sm:p-4 bg-[#0F2942] text-white flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2 min-w-0">
              <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-bold truncate">{t(currentLanguage, 'expressHeader')}</span>
            </div>
            <span className="text-[10px] text-emerald-200 shrink-0">{t(currentLanguage, 'expressLangBadge')}</span>
          </div>

          <div ref={chatScrollContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 text-xs">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-xl p-3 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-emerald-700 text-white rounded-tr-none'
                      : 'bg-white text-slate-900 rounded-tl-none border border-slate-200 shadow-2xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <div
                    className={`text-[10px] mt-1 text-right ${
                      msg.sender === 'user' ? 'text-emerald-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>

                  {msg.suggestedAnswers && msg.suggestedAnswers.length > 0 && msg.sender === 'assistant' && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100">
                      <div className="text-[10px] font-bold text-slate-500 mb-1.5 uppercase">
                        {t(currentLanguage, 'expressSampleHeader')}
                      </div>
                      <div className="space-y-1.5">
                        {msg.suggestedAnswers.map((sugg, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSendMessage(sugg)}
                            className="w-full text-left px-3 py-2 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-950 border border-slate-200 hover:border-emerald-300 rounded-lg text-[11px] transition-colors cursor-pointer text-slate-700"
                          >
                            “{sugg}”
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white rounded-xl rounded-tl-none p-2.5 border border-slate-200 flex items-center space-x-2 text-xs text-slate-600 shadow-2xs">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-700" />
                  <span>{t(currentLanguage, 'expressExtracting')}</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-white border-t border-slate-200">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                placeholder={t(currentLanguage, 'expressInputPlaceholder')}
                className="flex-1 min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 text-slate-900"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="min-w-[42px] min-h-[42px] p-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl shadow-2xs transition-colors cursor-pointer flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
