import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  Shield,
  AlertCircle,
  CheckCircle2,
  Phone,
  KeyRound,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import type { ConfirmationResult, RecaptchaVerifier, User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  signInWithGooglePopup,
  registerWithEmailVerification,
  signInWithEmailPassword,
  resendCurrentEmailVerification,
  sendResetPasswordEmail,
  createInvisibleRecaptcha,
  sendPhoneOtpCode,
  isFirebaseUserVerified,
  mapFirebaseUser,
  signOutFirebase
} from '../firebase';
import { hydrateCloudCitizenData } from '../lib/supabaseClient';
import { AppUser, LanguageCode } from '../types';
import { t } from '../i18n/languages';

interface AuthModalProps {
  currentLanguage: LanguageCode;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: AppUser) => void;
}

type AuthTab = 'google' | 'email' | 'phone';

export const AuthModal: React.FC<AuthModalProps> = ({
  currentLanguage,
  isOpen,
  onClose,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = useState<AuthTab>('google');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Email Auth state
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [awaitingEmailVerify, setAwaitingEmailVerify] = useState(false);

  // Phone OTP Auth state
  const [phoneDigits, setPhoneDigits] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const clearRecaptcha = () => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // Ignore clear errors if DOM already unmounted
      }
      recaptchaRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      clearRecaptcha();
      setErrorMsg(null);
      setInfoMsg(null);
    }
    return () => {
      clearRecaptcha();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const message = (err as { message?: string })?.message || '';
    if (
      code === 'auth/operation-not-allowed' ||
      code === 'auth/unauthorized-domain' ||
      code === 'auth/configuration-not-found'
    ) {
      return t(currentLanguage, 'authProviderNotEnabled');
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return t(currentLanguage, 'authErrorDefault');
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return t(currentLanguage, 'authErrorDefault');
    }
    if (message) return message;
    return t(currentLanguage, 'authErrorDefault');
  };

  const finalizeVerifiedUser = async (fbUser: FirebaseUser) => {
    const mapped = mapFirebaseUser(fbUser);
    try {
      await hydrateCloudCitizenData();
    } catch (syncErr) {
      console.warn('Initial cloud hydration notice:', syncErr);
    }
    onSuccess(mapped);
    onClose();
  };

  // 1. Google Sign-In
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const fbUser = await signInWithGooglePopup();
      await finalizeVerifiedUser(fbUser);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // 2. Email Sign-In / Sign-Up + Email Verification
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      if (isSignUp) {
        await registerWithEmailVerification(fullName, email, password);
        setAwaitingEmailVerify(true);
        setInfoMsg(t(currentLanguage, 'authEmailVerifyNotice', { email }));
      } else {
        const fbUser = await signInWithEmailPassword(email, password);
        if (!isFirebaseUserVerified(fbUser)) {
          await resendCurrentEmailVerification();
          setAwaitingEmailVerify(true);
          setInfoMsg(t(currentLanguage, 'authEmailVerifyNotice', { email }));
        } else {
          await finalizeVerifiedUser(fbUser);
        }
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCheckEmailVerified = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const current = auth.currentUser;
      if (!current) {
        setAwaitingEmailVerify(false);
        setErrorMsg(t(currentLanguage, 'authErrorDefault'));
        return;
      }
      await current.reload();
      if (auth.currentUser && isFirebaseUserVerified(auth.currentUser)) {
        await finalizeVerifiedUser(auth.currentUser);
      } else {
        setErrorMsg(t(currentLanguage, 'authVerifyRequiredErr'));
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await resendCurrentEmailVerification();
      setInfoMsg(t(currentLanguage, 'authEmailVerifyNotice', { email: auth.currentUser?.email || email }));
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg(t(currentLanguage, 'authEmailLabel'));
      return;
    }
    setLoading(true);
    try {
      await sendResetPasswordEmail(email);
      setInfoMsg(t(currentLanguage, 'authResetSent', { email: email.trim() }));
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // 3. Mobile OTP (India +91)
  const cleanPhoneDigits = phoneDigits.replace(/\D/g, '').slice(-10);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (cleanPhoneDigits.length !== 10) {
      setErrorMsg(t(currentLanguage, 'authPhonePlaceholder'));
      return;
    }
    setLoading(true);
    try {
      clearRecaptcha();
      const verifier = createInvisibleRecaptcha('adhikaar-recaptcha-container');
      recaptchaRef.current = verifier;
      const result = await sendPhoneOtpCode(`+91${cleanPhoneDigits}`, verifier);
      confirmationRef.current = result;
      setOtpSent(true);
    } catch (err) {
      clearRecaptcha();
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!confirmationRef.current || otpCode.trim().length < 6) {
      setErrorMsg(t(currentLanguage, 'authOtpLabel'));
      return;
    }
    setLoading(true);
    try {
      const cred = await confirmationRef.current.confirm(otpCode.trim());
      await finalizeVerifiedUser(cred.user);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorMsg(null);
    setInfoMsg(null);
    if (tab !== 'email') {
      setAwaitingEmailVerify(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-[#0F2942] text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm sm:text-base">
              {activeTab === 'email' && isSignUp
                ? t(currentLanguage, 'authRegisterTitle')
                : t(currentLanguage, 'authSignInTitle')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(currentLanguage, 'close')}
            className="min-w-[36px] min-h-[36px] p-1 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Provider Tabs */}
        <div className="grid grid-cols-3 bg-slate-100 p-1.5 gap-1 border-b border-slate-200">
          {(
            [
              { id: 'google' as AuthTab, label: t(currentLanguage, 'authTabGoogle') },
              { id: 'email' as AuthTab, label: t(currentLanguage, 'authTabEmail') },
              { id: 'phone' as AuthTab, label: t(currentLanguage, 'authTabPhone') }
            ]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSwitchTab(tab.id)}
              className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#0F2942] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-[#0F2942]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            {t(currentLanguage, 'authDesc')}
          </p>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{infoMsg}</span>
            </div>
          )}

          {/* TAB 1: GOOGLE */}
          {activeTab === 'google' && (
            <div className="space-y-4 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[46px] px-4 py-2.5 bg-white hover:bg-slate-50 border-2 border-slate-300 hover:border-[#0F2942] text-[#0F2942] rounded-xl text-sm font-bold shadow-2xs flex items-center justify-center space-x-3 transition-all cursor-pointer disabled:opacity-60"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>
                  {loading ? t(currentLanguage, 'authProcessing') : t(currentLanguage, 'authGoogleBtn')}
                </span>
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                {t(currentLanguage, 'authGoogleNote')}
              </p>
            </div>
          )}

          {/* TAB 2: EMAIL + VERIFICATION */}
          {activeTab === 'email' && awaitingEmailVerify && (
            <div className="space-y-3 pt-1">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                <div className="font-bold text-xs text-amber-950">
                  {t(currentLanguage, 'authEmailVerifyTitle')}
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {t(currentLanguage, 'authEmailVerifyNotice', { email: auth.currentUser?.email || email })}
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleCheckEmailVerified}
                className="w-full min-h-[42px] py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {loading ? t(currentLanguage, 'authProcessing') : t(currentLanguage, 'authCheckVerifiedBtn')}
                </span>
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResendVerification}
                  className="text-xs text-emerald-700 font-semibold hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t(currentLanguage, 'authResendVerifyBtn')}</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await signOutFirebase();
                    setAwaitingEmailVerify(false);
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
                >
                  {t(currentLanguage, 'back')}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'email' && !awaitingEmailVerify && (
            <div className="space-y-3">
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {isSignUp && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t(currentLanguage, 'authFullNameLabel')}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t(currentLanguage, 'authFullNamePlaceholder')}
                        className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 text-slate-900"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t(currentLanguage, 'authEmailLabel')}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      {t(currentLanguage, 'authPasswordLabel')}
                    </label>
                    {!isSignUp && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        {t(currentLanguage, 'authForgotPassBtn')}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 text-slate-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[42px] py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                >
                  {loading
                    ? t(currentLanguage, 'authProcessing')
                    : isSignUp
                    ? t(currentLanguage, 'authCreateAccountBtn')
                    : t(currentLanguage, 'authSignInBtn')}
                </button>
              </form>

              <div className="text-center pt-1 text-xs text-slate-500">
                {isSignUp ? (
                  <span>
                    {t(currentLanguage, 'authAlreadyHaveAccount')}{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(false);
                        setErrorMsg(null);
                      }}
                      className="text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      {t(currentLanguage, 'authSignInBtn')}
                    </button>
                  </span>
                ) : (
                  <span>
                    {t(currentLanguage, 'authNoAccount')}{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignUp(true);
                        setErrorMsg(null);
                      }}
                      className="text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      {t(currentLanguage, 'authCreateOne')}
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MOBILE OTP (+91) */}
          {activeTab === 'phone' && (
            <div className="space-y-3">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t(currentLanguage, 'authPhoneLabel')}
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-emerald-600">
                      <div className="px-3 py-2.5 bg-slate-100 border-r border-slate-300 text-xs font-bold text-[#0F2942] flex items-center space-x-1 shrink-0">
                        <Phone className="w-3.5 h-3.5 text-emerald-700" />
                        <span>+91</span>
                      </div>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        value={phoneDigits}
                        onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder={t(currentLanguage, 'authPhonePlaceholder')}
                        className="w-full min-h-[40px] px-3 py-2 bg-transparent text-xs sm:text-sm focus:outline-none text-slate-900 tabular-nums"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || cleanPhoneDigits.length !== 10}
                    className="w-full min-h-[42px] py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-colors cursor-pointer"
                  >
                    <span>
                      {loading ? t(currentLanguage, 'authProcessing') : t(currentLanguage, 'authSendOtpBtn')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t(currentLanguage, 'authOtpLabel')} (+91 {cleanPhoneDigits})
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="123456"
                        className="w-full min-h-[42px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold tracking-widest focus:ring-2 focus:ring-emerald-600 text-slate-900 tabular-nums"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otpCode.length < 6}
                    className="w-full min-h-[42px] py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    {loading ? t(currentLanguage, 'authProcessing') : t(currentLanguage, 'authVerifyOtpBtn')}
                  </button>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handleSendOtp()}
                      className="text-xs text-emerald-700 font-semibold hover:underline cursor-pointer"
                    >
                      {t(currentLanguage, 'authResendOtpBtn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                        setErrorMsg(null);
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
                    >
                      {t(currentLanguage, 'authChangePhoneBtn')}
                    </button>
                  </div>
                </form>
              )}
              <div id="adhikaar-recaptcha-container" />
            </div>
          )}

          {/* Continue as Guest */}
          <div className="pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[38px] py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              {t(currentLanguage, 'authQuickDemoBtn')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
