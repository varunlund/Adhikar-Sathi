import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, User, MapPin, IndianRupee, GraduationCap } from 'lucide-react';
import { CitizenProfile, Gender, CasteCategory, EducationLevel, OccupationType, LanguageCode } from '../types';
import {
  t,
  ALL_INDIAN_STATES_CANONICAL,
  getLocalizedState,
  getLocalizedGender,
  getLocalizedCategory,
  getLocalizedOccupation,
  getLocalizedEducation,
  getLocalizedRationCard
} from '../i18n/languages';

interface ManualProfileFormProps {
  currentLanguage: LanguageCode;
  initialProfile?: CitizenProfile;
  onSubmit: (profile: CitizenProfile) => void;
  onCancel: () => void;
}

const OCCUPATION_OPTIONS: OccupationType[] = [
  'student',
  'farmer',
  'small_marginal_farmer',
  'artisan_craftsman',
  'street_vendor',
  'daily_wage_worker',
  'unemployed',
  'self_employed',
  'senior_citizen'
];

const EDUCATION_OPTIONS: EducationLevel[] = [
  'below_10th',
  '10th_pass',
  '12th_pass',
  'diploma',
  'undergraduate',
  'postgraduate',
  'vocational'
];

const CATEGORY_OPTIONS: CasteCategory[] = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];
const GENDER_OPTIONS: Gender[] = ['male', 'female', 'transgender', 'other'];
const RATION_OPTIONS: Array<'None' | 'BPL' | 'AAY' | 'APL'> = ['None', 'BPL', 'AAY', 'APL'];

export const ManualProfileForm: React.FC<ManualProfileFormProps> = ({
  currentLanguage,
  initialProfile = {},
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState<CitizenProfile>({
    fullName: initialProfile.fullName || '',
    age: initialProfile.age || 20,
    gender: initialProfile.gender || 'male',
    state: initialProfile.state || 'Uttar Pradesh',
    district: initialProfile.district || '',
    annualFamilyIncome: initialProfile.annualFamilyIncome ?? 180000,
    casteCategory: initialProfile.casteCategory || 'OBC',
    educationLevel: initialProfile.educationLevel || 'undergraduate',
    currentCourse: initialProfile.currentCourse || 'B.Tech / Engineering',
    occupation: initialProfile.occupation || 'student',
    isStudent: initialProfile.isStudent ?? true,
    hasDisability: initialProfile.hasDisability ?? false,
    disabilityPercentage: initialProfile.disabilityPercentage || 0,
    landHoldingAcres: initialProfile.landHoldingAcres || 0,
    hasBplOrRationCard: initialProfile.hasBplOrRationCard ?? false,
    rationCardType: initialProfile.rationCardType || 'None'
  });

  const handleChange = (field: keyof CitizenProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-200 gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 inline-block">
            {t(currentLanguage, 'manualBadge')}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F2942] mt-1.5">
            {t(currentLanguage, 'manualTitle')}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {t(currentLanguage, 'manualSub')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#0F2942] border border-slate-300 bg-white rounded-lg hover:bg-slate-50 transition-colors cursor-pointer flex items-center space-x-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(currentLanguage, 'prevHome')}</span>
          </button>
          <button
            type="button"
            onClick={() => onSubmit(formData)}
            className="min-h-[40px] px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-2xs transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <span>{t(currentLanguage, 'nextMatchSchemes')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Section 1: Basic Demographics */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 text-[#0F2942] font-bold text-sm border-b border-slate-100 pb-2.5">
            <User className="w-4 h-4 text-emerald-700" />
            <span>{t(currentLanguage, 'manualSec1')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualFullName')}
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder={t(currentLanguage, 'manualFullNamePlaceholder')}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'labelAge')}{' '}
                <span className="text-emerald-700 font-bold tabular-nums">
                  {formData.age} {t(currentLanguage, 'yearsUnit')}
                </span>
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={formData.age || 20}
                  onChange={(e) => handleChange('age', parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={formData.age || ''}
                  onChange={(e) => handleChange('age', parseInt(e.target.value, 10))}
                  className="w-16 min-h-[38px] px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-xs text-center tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'labelGender').replace(/:$/, '')}
              </label>
              <select
                value={formData.gender}
                onChange={(e) => handleChange('gender', e.target.value as Gender)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900 cursor-pointer"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {getLocalizedGender(g, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Domicile & Social Category */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 text-[#0F2942] font-bold text-sm border-b border-slate-100 pb-2.5">
            <MapPin className="w-4 h-4 text-emerald-700" />
            <span>{t(currentLanguage, 'manualSec2')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualStateLabel')}
              </label>
              <select
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900 cursor-pointer"
              >
                {ALL_INDIAN_STATES_CANONICAL.map(s => (
                  <option key={s} value={s}>
                    {getLocalizedState(s, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualDistrictLabel')}
              </label>
              <input
                type="text"
                value={formData.district}
                onChange={(e) => handleChange('district', e.target.value)}
                placeholder={t(currentLanguage, 'manualDistrictPlaceholder')}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'labelSocialCategory').replace(/:$/, '')}
              </label>
              <select
                value={formData.casteCategory}
                onChange={(e) => handleChange('casteCategory', e.target.value as CasteCategory)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900 cursor-pointer"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {getLocalizedCategory(cat, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Annual Income & Economic Status */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 text-[#0F2942] font-bold text-sm border-b border-slate-100 pb-2.5">
            <IndianRupee className="w-4 h-4 text-emerald-700" />
            <span>{t(currentLanguage, 'manualSec3')}</span>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700">
                {t(currentLanguage, 'manualTotalIncomeLabel')}
                <span className="text-base font-extrabold text-emerald-700 ml-2 tabular-nums">
                  ₹{formData.annualFamilyIncome?.toLocaleString('en-IN')}
                </span>
                <span className="text-slate-500 text-xs ml-1 tabular-nums">
                  ({((formData.annualFamilyIncome || 0) / 100000).toFixed(2)} {t(currentLanguage, 'lakhsUnit')})
                </span>
              </label>

              {/* Quick Income Preset Buttons */}
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {[100000, 180000, 250000, 500000, 800000].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleChange('annualFamilyIncome', amt)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer tabular-nums ${
                      formData.annualFamilyIncome === amt
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    ₹{(amt / 100000)} {t(currentLanguage, 'lakhsUnit')}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="range"
              min="30000"
              max="1500000"
              step="10000"
              value={formData.annualFamilyIncome || 180000}
              onChange={(e) => handleChange('annualFamilyIncome', parseInt(e.target.value, 10))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualRationLabel')}
              </label>
              <select
                value={formData.rationCardType}
                onChange={(e) => {
                  const val = e.target.value as any;
                  handleChange('rationCardType', val);
                  handleChange('hasBplOrRationCard', val !== 'None');
                }}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 cursor-pointer"
              >
                {RATION_OPTIONS.map((rc) => (
                  <option key={rc} value={rc}>
                    {getLocalizedRationCard(rc, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualLandLabel')}
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formData.landHoldingAcres}
                onChange={(e) => handleChange('landHoldingAcres', parseFloat(e.target.value) || 0)}
                placeholder={t(currentLanguage, 'manualLandPlaceholder')}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Education & Occupation */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 text-[#0F2942] font-bold text-sm border-b border-slate-100 pb-2.5">
            <GraduationCap className="w-4 h-4 text-emerald-700" />
            <span>{t(currentLanguage, 'manualSec4')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualOccLabel')}
              </label>
              <select
                value={formData.occupation}
                onChange={(e) => {
                  const occ = e.target.value as OccupationType;
                  handleChange('occupation', occ);
                  handleChange('isStudent', occ === 'student');
                }}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 cursor-pointer"
              >
                {OCCUPATION_OPTIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {getLocalizedOccupation(occ, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualEduLabel')}
              </label>
              <select
                value={formData.educationLevel}
                onChange={(e) => handleChange('educationLevel', e.target.value as EducationLevel)}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 cursor-pointer"
              >
                {EDUCATION_OPTIONS.map((edu) => (
                  <option key={edu} value={edu}>
                    {getLocalizedEducation(edu, currentLanguage)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(currentLanguage, 'manualCourseLabel')}
              </label>
              <input
                type="text"
                value={formData.currentCourse}
                onChange={(e) => handleChange('currentCourse', e.target.value)}
                placeholder={t(currentLanguage, 'manualCoursePlaceholder')}
                className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
              />
            </div>
          </div>

          {/* Disability / PwD Checkbox */}
          <div className="pt-2.5 border-t border-slate-100 flex items-center space-x-3">
            <input
              type="checkbox"
              id="disabilityCheck"
              checked={formData.hasDisability}
              onChange={(e) => handleChange('hasDisability', e.target.checked)}
              className="w-4 h-4 text-emerald-700 rounded border-slate-300 focus:ring-emerald-600 cursor-pointer"
            />
            <label htmlFor="disabilityCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
              {t(currentLanguage, 'unifiedPwdCheck')}
            </label>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-[#0F2942] text-white rounded-2xl shadow-sm">
          <div className="text-xs text-slate-300 leading-relaxed">
            <span className="font-bold text-white block text-sm mb-0.5">{t(currentLanguage, 'manualFooterTitle')}</span>
            {t(currentLanguage, 'manualFooterSub')}
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 border border-slate-500 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              {t(currentLanguage, 'cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial min-h-[44px] px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
            >
              <span>{t(currentLanguage, 'matchSchemesNow')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
