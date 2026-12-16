import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import {
  LanguageCode,
  CitizenProfile,
  GovernmentScheme,
  EligibilityEvaluation,
  AppUser
} from './types';
import { OFFICIAL_GOVERNMENT_SCHEMES } from './data/schemesData';
import { evaluateAllSchemes } from './engine/eligibilityEngine';
import {
  subscribeToAuthState,
  hydrateCloudCitizenData,
  getSavedSchemeIds,
  toggleSaveScheme,
  saveLocalProfile,
  getLocalProfile,
  logoutUser
} from './lib/supabaseClient';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { AppStepNavigation, AppStep } from './components/AppStepNavigation';

const RequirementDiscovery = lazy(() =>
  import('./components/RequirementDiscovery').then((m) => ({ default: m.RequirementDiscovery }))
);
const VoiceWorkflowModal = lazy(() =>
  import('./components/VoiceWorkflowModal').then((m) => ({ default: m.VoiceWorkflowModal }))
);
const ManualProfileForm = lazy(() =>
  import('./components/ManualProfileForm').then((m) => ({ default: m.ManualProfileForm }))
);
const DocumentUploadModal = lazy(() =>
  import('./components/DocumentUploadModal').then((m) => ({ default: m.DocumentUploadModal }))
);
const SchemeResultsView = lazy(() =>
  import('./components/SchemeResultsView').then((m) => ({ default: m.SchemeResultsView }))
);
const ChatbotDrawer = lazy(() =>
  import('./components/ChatbotDrawer').then((m) => ({ default: m.ChatbotDrawer }))
);
const UserDashboard = lazy(() =>
  import('./components/UserDashboard').then((m) => ({ default: m.UserDashboard }))
);
const SchemeDetailPage = lazy(() =>
  import('./components/SchemeDetailPage').then((m) => ({ default: m.SchemeDetailPage }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const VerificationDashboard = lazy(() =>
  import('./components/VerificationDashboard').then((m) => ({ default: m.VerificationDashboard }))
);

type AppView =
  | 'home'
  | 'typed_discovery'
  | 'manual_form'
  | 'results'
  | 'all_schemes'
  | 'dashboard'
  | 'scheme_detail'
  | 'verification';

const VALID_LANGUAGES: LanguageCode[] = ['en', 'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'kn', 'pa', 'ml'];
const LANGUAGE_STORAGE_KEY = 'adhikaar_language';

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null;
    if (saved && VALID_LANGUAGES.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'hi';
}

const ViewFallback = () => (
  <div className="max-w-5xl mx-auto px-4 py-12 flex items-center justify-center">
    <div className="w-7 h-7 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin" />
  </div>
);

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>(getInitialLanguage);
  const [activeView, setActiveView] = useState<AppView>('home');

  // Modals & Drawers
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isDocUploadOpen, setIsDocUploadOpen] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [activeChatScheme, setActiveChatScheme] = useState<GovernmentScheme | undefined>(undefined);
  const [activeChatEvaluation, setActiveChatEvaluation] = useState<EligibilityEvaluation | undefined>(undefined);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // User & Storage state
  const [user, setUser] = useState<AppUser | null>(null);
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>([]);
  const [currentProfile, setCurrentProfile] = useState<CitizenProfile>({});
  const [liveSchemes, setLiveSchemes] = useState<GovernmentScheme[]>(OFFICIAL_GOVERNMENT_SCHEMES);

  const refreshLiveSchemes = useCallback(async () => {
    try {
      const res = await fetch('/api/schemes');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.schemes) && json.schemes.length > 0) {
          setLiveSchemes(json.schemes);
        }
      }
    } catch {
      // Fallback cleanly to bundled seed catalog
    }
  }, []);

  useEffect(() => {
    void refreshLiveSchemes();
  }, [refreshLiveSchemes]);

  // Evaluated schemes list & optional category filter for All Schemes browsing
  const [allSchemesCategory, setAllSchemesCategory] = useState<string>('ALL');
  const [evaluatedSchemes, setEvaluatedSchemes] = useState<{
    scheme: GovernmentScheme;
    evaluation: EligibilityEvaluation;
  }[]>([]);

  // Dedicated Scheme Detail Page state
  const [detailScheme, setDetailScheme] = useState<GovernmentScheme | null>(null);
  const [detailEvaluation, setDetailEvaluation] = useState<EligibilityEvaluation | undefined>(undefined);
  const [detailReturnView, setDetailReturnView] = useState<AppView>('results');

  const handleViewSchemeDetails = useCallback(
    (scheme: GovernmentScheme, evaluation?: EligibilityEvaluation) => {
      setDetailScheme(scheme);
      setDetailEvaluation(evaluation);
      setDetailReturnView((prev) => (activeView === 'scheme_detail' ? prev : activeView));
      setActiveView('scheme_detail');
    },
    [activeView]
  );

  // Open chatbot with optional scheme and evaluation context
  const handleOpenChatbot = useCallback((scheme?: GovernmentScheme, evaluation?: EligibilityEvaluation) => {
    setActiveChatScheme(scheme);
    setActiveChatEvaluation(evaluation);
    setIsChatbotOpen(true);
  }, []);

  // Persist selected language and update document lang attribute
  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, currentLanguage);
    } catch {
      // Ignore storage access errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentLanguage;
    }
  }, [currentLanguage]);

  // Re-evaluate visible results in the newly selected language immediately
  useEffect(() => {
    if (evaluatedSchemes.length > 0) {
      const profileToEval =
        activeView === 'all_schemes' || (activeView === 'scheme_detail' && detailReturnView === 'all_schemes')
          ? {}
          : currentProfile;
      const updatedResults = evaluateAllSchemes(profileToEval, liveSchemes, currentLanguage);
      setEvaluatedSchemes(updatedResults);

      if (activeChatScheme) {
        const refreshed = updatedResults.find((r) => r.scheme.id === activeChatScheme.id);
        if (refreshed) {
          setActiveChatEvaluation(refreshed.evaluation);
        }
      }

      if (detailScheme) {
        const refreshedDetail = updatedResults.find((r) => r.scheme.id === detailScheme.id);
        if (refreshedDetail) {
          setDetailEvaluation(refreshedDetail.evaluation);
        }
      }
    }
  }, [currentLanguage, liveSchemes]);

  // Subscribe to Firebase Auth state & hydrate user data
  useEffect(() => {
    const cachedProfile = getLocalProfile();
    if (cachedProfile && Object.keys(cachedProfile).length > 0) {
      setCurrentProfile(cachedProfile);
    }

    const unsubscribe = subscribeToAuthState(async (loggedUser, isVerified) => {
      if (loggedUser && isVerified) {
        setUser(loggedUser);
        try {
          const cloud = await hydrateCloudCitizenData();
          setSavedSchemeIds(cloud.savedSchemeIds);
          if (cloud.profile && Object.keys(cloud.profile).length > 0) {
            setCurrentProfile(cloud.profile);
          }
        } catch (err) {
          console.warn('Cloud hydration notice:', err);
          const ids = await getSavedSchemeIds();
          setSavedSchemeIds(ids);
        }
      } else {
        setUser(null);
        const ids = await getSavedSchemeIds();
        setSavedSchemeIds(ids);
      }
    });

    return () => unsubscribe();
  }, []);

  // Scroll to top smoothly when switching main view on mobile/desktop
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeView]);

  // Run Deterministic TypeScript Rule Engine on Profile
  const handleEvaluateProfile = useCallback((profile: CitizenProfile) => {
    setCurrentProfile(profile);
    saveLocalProfile(profile);

    const results = evaluateAllSchemes(profile, liveSchemes, currentLanguage);
    setEvaluatedSchemes(results);
    setActiveView('results');

    setIsVoiceModalOpen(false);
    setIsDocUploadOpen(false);
  }, [currentLanguage, liveSchemes]);

  // Toggle Save / Bookmark (optimistic UI + persistent sync)
  const handleToggleSave = useCallback(async (schemeId: string) => {
    setSavedSchemeIds((prev) =>
      prev.includes(schemeId) ? prev.filter((id) => id !== schemeId) : [...prev, schemeId]
    );
    try {
      await toggleSaveScheme(schemeId);
      const updated = await getSavedSchemeIds();
      setSavedSchemeIds(updated);
    } catch (err) {
      console.error('Bookmark toggle error:', err);
      const updated = await getSavedSchemeIds();
      setSavedSchemeIds(updated);
    }
  }, []);

  // Logout handler
  const handleLogout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setSavedSchemeIds([]);
  }, []);

  // View All Schemes without personal profile
  const handleViewAllSchemes = useCallback(() => {
    const unconditionedResults = evaluateAllSchemes({}, liveSchemes, currentLanguage);
    setEvaluatedSchemes(unconditionedResults);
    setAllSchemesCategory('ALL');
    setActiveView('all_schemes');
  }, [currentLanguage, liveSchemes]);

  // Browse specific category from Home Page directory
  const handleBrowseCategory = useCallback((category: string) => {
    const unconditionedResults = evaluateAllSchemes({}, liveSchemes, currentLanguage);
    setEvaluatedSchemes(unconditionedResults);
    setAllSchemesCategory(category);
    setActiveView('all_schemes');
  }, [currentLanguage, liveSchemes]);

  // Map activeView to pipeline step
  const getCurrentStep = (): AppStep => {
    if (activeView === 'home') return 'home';
    if (activeView === 'typed_discovery' || activeView === 'manual_form') return 'discovery';
    if (activeView === 'results' || activeView === 'all_schemes' || activeView === 'scheme_detail') return 'results';
    return 'dashboard';
  };

  const handleStepNavigate = (step: AppStep) => {
    if (step === 'home') {
      setActiveView('home');
    } else if (step === 'discovery') {
      setActiveView('typed_discovery');
    } else if (step === 'results') {
      if (evaluatedSchemes.length === 0) {
        handleEvaluateProfile(currentProfile);
      } else {
        setActiveView('results');
      }
    } else if (step === 'dashboard') {
      setActiveView('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-950">
      {/* Top Civic Header */}
      <Header
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        user={user}
        savedCount={savedSchemeIds.length}
        activeView={activeView}
        onOpenDashboard={() => setActiveView('dashboard')}
        onOpenVerification={() => setActiveView('verification')}
        onOpenChatbot={() => handleOpenChatbot()}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onNavigateHome={() => setActiveView('home')}
        onNavigateAllSchemes={handleViewAllSchemes}
      />

      {/* Contextual Non-Sticky Pipeline Stepper (Only inside active workflows) */}
      {activeView !== 'home' && activeView !== 'verification' && (
        <AppStepNavigation
          currentLanguage={currentLanguage}
          currentStep={getCurrentStep()}
          onNavigate={handleStepNavigate}
          hasProfileData={Object.keys(currentProfile).length > 0}
          evaluatedSchemesCount={evaluatedSchemes.length}
          savedSchemesCount={savedSchemeIds.length}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {activeView === 'home' && (
          <HeroSection
            currentLanguage={currentLanguage}
            schemes={liveSchemes}
            onSelectTypeRequirement={() => setActiveView('typed_discovery')}
            onSelectSpeakRequirement={() => setIsVoiceModalOpen(true)}
            onOpenChatbot={() => handleOpenChatbot()}
            onSelectManualForm={() => setActiveView('manual_form')}
            onSelectDocumentUpload={() => setIsDocUploadOpen(true)}
            onBrowseAllSchemes={handleViewAllSchemes}
            onBrowseCategory={handleBrowseCategory}
          />
        )}

        <Suspense fallback={<ViewFallback />}>
          {activeView === 'typed_discovery' && (
            <RequirementDiscovery
              currentLanguage={currentLanguage}
              onLanguageChange={setCurrentLanguage}
              onCompleteProfile={handleEvaluateProfile}
              onCancel={() => setActiveView('home')}
            />
          )}

          {activeView === 'manual_form' && (
            <ManualProfileForm
              currentLanguage={currentLanguage}
              initialProfile={currentProfile}
              onSubmit={handleEvaluateProfile}
              onCancel={() => setActiveView('home')}
            />
          )}

          {(activeView === 'results' || activeView === 'all_schemes') && (
            <SchemeResultsView
              currentLanguage={currentLanguage}
              evaluatedSchemes={evaluatedSchemes}
              userProfile={activeView === 'results' ? currentProfile : undefined}
              initialCategory={activeView === 'all_schemes' ? allSchemesCategory : 'ALL'}
              savedSchemeIds={savedSchemeIds}
              onToggleSave={handleToggleSave}
              onEditProfile={() => setActiveView('typed_discovery')}
              onReset={() => setActiveView('home')}
              onNavigateDashboard={() => setActiveView('dashboard')}
              onOpenChatbot={handleOpenChatbot}
              onViewSchemeDetails={handleViewSchemeDetails}
            />
          )}

          {activeView === 'scheme_detail' && detailScheme && (
            <SchemeDetailPage
              currentLanguage={currentLanguage}
              scheme={detailScheme}
              evaluation={detailEvaluation}
              isSaved={savedSchemeIds.includes(detailScheme.id)}
              onToggleSave={handleToggleSave}
              onBack={() => setActiveView(detailReturnView)}
              onOpenChatbot={handleOpenChatbot}
            />
          )}

          {activeView === 'dashboard' && (
            <UserDashboard
              currentLanguage={currentLanguage}
              user={user}
              savedSchemeIds={savedSchemeIds}
              savedProfile={currentProfile}
              onToggleSave={handleToggleSave}
              onLogout={handleLogout}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onStartDiscovery={() => setActiveView('typed_discovery')}
              onClose={() => setActiveView('home')}
              onNavigateResults={() => setActiveView('results')}
              onSelectScheme={(s) => handleViewSchemeDetails(s)}
            />
          )}

          {activeView === 'verification' && (
            <VerificationDashboard
              currentLanguage={currentLanguage}
              onBack={() => setActiveView('home')}
              onSelectScheme={(s) => handleViewSchemeDetails(s)}
              onSchemesUpdated={() => void refreshLiveSchemes()}
            />
          )}
        </Suspense>
      </main>

      {/* Modals & Overlays */}
      <Suspense fallback={null}>
        {isVoiceModalOpen && (
          <VoiceWorkflowModal
            currentLanguage={currentLanguage}
            onLanguageChange={setCurrentLanguage}
            onCompleteProfile={handleEvaluateProfile}
            onSwitchToTyping={() => {
              setIsVoiceModalOpen(false);
              setActiveView('typed_discovery');
            }}
            onClose={() => setIsVoiceModalOpen(false)}
          />
        )}

        {isDocUploadOpen && (
          <DocumentUploadModal
            currentLanguage={currentLanguage}
            onConfirmProfile={handleEvaluateProfile}
            onClose={() => setIsDocUploadOpen(false)}
          />
        )}

        {isChatbotOpen && (
          <ChatbotDrawer
            isOpen={isChatbotOpen}
            onClose={() => setIsChatbotOpen(false)}
            currentLanguage={currentLanguage}
            onNavigateToDiscovery={() => {
              setIsChatbotOpen(false);
              setActiveView('typed_discovery');
            }}
            activeScheme={activeChatScheme}
            activeEvaluation={activeChatEvaluation}
            userProfile={currentProfile}
            onSelectScheme={(s) => {
              setActiveChatScheme(s);
              setActiveChatEvaluation(undefined);
            }}
            onApplyChatProfile={(prof) => {
              setIsChatbotOpen(false);
              handleEvaluateProfile(prof);
            }}
            onViewSchemeFromChat={(s) => {
              setIsChatbotOpen(false);
              handleViewSchemeDetails(s);
            }}
          />
        )}

        {isAuthModalOpen && (
          <AuthModal
            currentLanguage={currentLanguage}
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onSuccess={(loggedUser) => {
              setUser(loggedUser);
              getSavedSchemeIds().then(setSavedSchemeIds).catch(() => {});
            }}
          />
        )}
      </Suspense>

      {/* Footer */}
      <Footer
        currentLanguage={currentLanguage}
        onOpenChatbot={() => handleOpenChatbot()}
      />
    </div>
  );
}
