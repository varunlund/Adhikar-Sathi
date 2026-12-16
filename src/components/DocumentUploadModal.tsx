import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw, X, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { CitizenProfile, DocumentExtractionResult, LanguageCode, CasteCategory } from '../types';
import {
  t,
  ALL_INDIAN_STATES_CANONICAL,
  getLocalizedState,
  getLocalizedCategory,
  getLocalizedOccupation
} from '../i18n/languages';

interface DocumentUploadModalProps {
  currentLanguage: LanguageCode;
  onConfirmProfile: (profile: CitizenProfile) => void;
  onClose: () => void;
}

type EditableDocField = 'fullName' | 'age' | 'state' | 'annualFamilyIncome' | 'casteCategory' | 'currentCourse';

const CASTE_CATEGORIES: CasteCategory[] = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];

export const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  currentLanguage,
  onConfirmProfile,
  onClose
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractionResult, setExtractionResult] = useState<DocumentExtractionResult | null>(null);
  const [verifiedProfile, setVerifiedProfile] = useState<CitizenProfile>({});
  const [activeStep, setActiveStep] = useState<'upload' | 'verify'>('upload');
  const [editingField, setEditingField] = useState<EditableDocField | null>(null);
  const [editDraft, setEditDraft] = useState<string>('');
  const [hasConfirmedReview, setHasConfirmedReview] = useState<boolean>(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg(t(currentLanguage, 'docInvalidType'));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(t(currentLanguage, 'docTooLarge'));
      return;
    }

    setErrorMsg(null);
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleProcessDocument = async (base64Payload?: string, mime = 'image/jpeg') => {
    const payload = base64Payload || filePreview;
    if (!payload) return;

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/ai/parse-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: payload,
          mimeType: selectedFile?.type || mime,
          documentTypeHint: 'Official Government Document',
          language: currentLanguage
        })
      });

      if (!response.ok) {
        throw new Error('Server document extraction error');
      }

      const data: DocumentExtractionResult = await response.json();
      setExtractionResult(data);
      setVerifiedProfile(data.extractedFields || {});
      setEditingField(null);
      setHasConfirmedReview(false);
      // Immediately clear raw uploaded document buffer from memory after extraction
      setFilePreview(null);
      setSelectedFile(null);
      setActiveStep('verify');
    } catch (err: any) {
      console.error('OCR Error:', err);
      setErrorMsg(t(currentLanguage, 'docOcrError'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoadSample = (sampleType: 'income' | 'aadhaar' | 'marksheet') => {
    setIsProcessing(true);
    setErrorMsg(null);

    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 380;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#fefefe';
      ctx.fillRect(0, 0, 600, 380);
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 20px sans-serif';

      if (sampleType === 'income') {
        ctx.fillText('GOVERNMENT OF UTTAR PRADESH', 120, 50);
        ctx.font = '16px sans-serif';
        ctx.fillText('OFFICE OF THE TEHSILDAR, LUCKNOW', 130, 80);
        ctx.fillText('INCOME CERTIFICATE', 200, 110);
        ctx.font = '14px sans-serif';
        ctx.fillText('Applicant: Amit Kumar S/o Ram Vilas', 50, 160);
        ctx.fillText('Domicile: Uttar Pradesh, District: Lucknow', 50, 190);
        ctx.fillText('Social Category: OBC (Other Backward Class)', 50, 220);
        ctx.fillText('Total Certified Annual Income: Rs. 1,80,000/-', 50, 250);
        ctx.fillText('Verification Date: 12-Oct-2026', 50, 280);
      } else if (sampleType === 'aadhaar') {
        ctx.fillText('UNIQUE IDENTIFICATION AUTHORITY OF INDIA', 80, 50);
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('AADHAAR CARD', 220, 80);
        ctx.font = '14px sans-serif';
        ctx.fillText('Name: Sneha Patil', 50, 150);
        ctx.fillText('DOB: 15/06/2007 (Age: 19)', 50, 180);
        ctx.fillText('Gender: Female', 50, 210);
        ctx.fillText('Address: Pune, Maharashtra - 411001', 50, 240);
      } else {
        ctx.fillText('MAHARASHTRA STATE BOARD OF TECHNICAL EDUCATION', 50, 50);
        ctx.font = '16px sans-serif';
        ctx.fillText('POLYTECHNIC DIPLOMA MARKSHEET', 150, 80);
        ctx.font = '14px sans-serif';
        ctx.fillText('Student Name: Rajesh Deshmukh', 50, 150);
        ctx.fillText('Course: Diploma in Mechanical Engineering', 50, 180);
        ctx.fillText('Year: 2nd Year (Pass - 74.5%)', 50, 210);
        ctx.fillText('Category: EWS / General', 50, 240);
      }
    }

    const dataUrl = canvas.toDataURL('image/jpeg');
    setFilePreview(dataUrl);

    handleProcessDocument(dataUrl, 'image/jpeg');
  };

  const handleUpdateVerifiedField = (field: keyof CitizenProfile, val: any) => {
    setVerifiedProfile(prev => ({ ...prev, [field]: val }));
  };

  const startEditing = (field: EditableDocField, initialVal: string) => {
    setEditingField(field);
    setEditDraft(initialVal);
  };

  const commitEditing = (field: EditableDocField) => {
    if (field === 'fullName') {
      handleUpdateVerifiedField('fullName', editDraft.trim());
    } else if (field === 'age') {
      const parsed = parseInt(editDraft, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 120) {
        handleUpdateVerifiedField('age', parsed);
      }
    } else if (field === 'state') {
      if (editDraft) handleUpdateVerifiedField('state', editDraft);
    } else if (field === 'annualFamilyIncome') {
      const parsed = parseInt(editDraft, 10);
      if (!isNaN(parsed) && parsed >= 0) {
        handleUpdateVerifiedField('annualFamilyIncome', parsed);
      }
    } else if (field === 'casteCategory') {
      if (editDraft) handleUpdateVerifiedField('casteCategory', editDraft as CasteCategory);
    } else if (field === 'currentCourse') {
      if (editDraft.trim()) {
        handleUpdateVerifiedField('currentCourse', editDraft.trim());
        handleUpdateVerifiedField('occupation', 'student');
        handleUpdateVerifiedField('isStudent', true);
      }
    }
    setEditingField(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="bg-[#0F2942] text-white p-4 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-600 flex items-center justify-center text-white shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base truncate">{t(currentLanguage, 'docModalTitle')}</h3>
              <p className="text-[11px] text-slate-300 truncate">{t(currentLanguage, 'docModalSub')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(currentLanguage, 'close')}
            className="min-w-[38px] min-h-[38px] p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {activeStep === 'upload' ? (
            <>
              {/* File Upload Dropzone */}
              <div className="border-2 border-dashed border-slate-300 hover:border-emerald-600 rounded-2xl p-6 text-center bg-slate-50 transition-colors">
                <input
                  type="file"
                  id="docFileInput"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="docFileInput"
                  className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-[#0F2942]">
                    {t(currentLanguage, 'docDropTitle')}
                  </span>
                  <span className="text-xs text-slate-500">
                    {t(currentLanguage, 'docDropSub')}
                  </span>
                </label>

                {selectedFile && (
                  <div className="mt-4 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate">
                      {t(currentLanguage, 'docSelectedLabel')}{' '}
                      <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(0)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleProcessDocument()}
                      disabled={isProcessing}
                      className="min-h-[36px] px-3.5 py-1.5 bg-emerald-700 text-white font-bold rounded-lg hover:bg-emerald-800 cursor-pointer"
                    >
                      {t(currentLanguage, 'docProcessBtn')}
                    </button>
                  </div>
                )}
              </div>

              {/* Sample Test Documents Section */}
              <div className="pt-1">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {t(currentLanguage, 'docOrTestSample')}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleLoadSample('income')}
                    disabled={isProcessing}
                    className="p-3 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-400 rounded-xl text-left transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-xs text-[#0F2942] block">
                      {t(currentLanguage, 'docSampleIncome')}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {t(currentLanguage, 'docSampleIncomeSub')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadSample('aadhaar')}
                    disabled={isProcessing}
                    className="p-3 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-400 rounded-xl text-left transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-xs text-[#0F2942] block">
                      {t(currentLanguage, 'docSampleAadhaar')}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {t(currentLanguage, 'docSampleAadhaarSub')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadSample('marksheet')}
                    disabled={isProcessing}
                    className="p-3 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-400 rounded-xl text-left transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-xs text-[#0F2942] block">
                      {t(currentLanguage, 'docSampleMarksheet')}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {t(currentLanguage, 'docSampleMarksheetSub')}
                    </span>
                  </button>
                </div>
              </div>

              {/* Security & Privacy Notice */}
              <div className="p-3.5 bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#0F2942]">{t(currentLanguage, 'docPrivacyTitle')} </span>
                  {t(currentLanguage, 'docPrivacyBody')}
                </div>
              </div>

              {isProcessing && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-3 text-xs text-emerald-900">
                  <RefreshCw className="w-5 h-5 animate-spin text-emerald-700 shrink-0" />
                  <span>{t(currentLanguage, 'docProcessingMsg')}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </>
          ) : (
            /* Step 2: Verification & Correction Table */
            <div className="space-y-4">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2 text-xs text-emerald-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {t(currentLanguage, 'docVerifiedBanner', {
                    docType: extractionResult?.documentType || '—',
                    conf: Math.round((extractionResult?.confidence || 0.9) * 100)
                  })}
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[420px]">
                  <thead className="bg-slate-100 border-b border-slate-200 text-slate-700">
                    <tr>
                      <th className="py-2.5 px-3">{t(currentLanguage, 'docColField')}</th>
                      <th className="py-2.5 px-3">{t(currentLanguage, 'docColValue')}</th>
                      <th className="py-2.5 px-3 text-right">{t(currentLanguage, 'docColAction')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {/* Full Name */}
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">
                        {t(currentLanguage, 'docFieldFullName')}
                      </td>
                      <td className="py-2.5 px-3 text-[#0F2942] font-medium">
                        {editingField === 'fullName' ? (
                          <input
                            type="text"
                            value={editDraft}
                            onChange={e => setEditDraft(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && commitEditing('fullName')}
                            className="w-full px-2 py-1 border border-emerald-500 rounded text-xs bg-white"
                            autoFocus
                          />
                        ) : (
                          verifiedProfile.fullName || (
                            <span className="italic text-slate-400">{t(currentLanguage, 'docNotInDoc')}</span>
                          )
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {editingField === 'fullName' ? (
                          <button
                            type="button"
                            onClick={() => commitEditing('fullName')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditing('fullName', verifiedProfile.fullName || '')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                          >
                            {t(currentLanguage, 'editBtn')}
                          </button>
                        )}
                      </td>
                    </tr>

                    {/* Age */}
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">
                        {t(currentLanguage, 'docFieldAge')}
                      </td>
                      <td className="py-2.5 px-3 text-[#0F2942] font-medium tabular-nums">
                        {editingField === 'age' ? (
                          <input
                            type="number"
                            min="0"
                            max="120"
                            value={editDraft}
                            onChange={e => setEditDraft(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && commitEditing('age')}
                            className="w-24 px-2 py-1 border border-emerald-500 rounded text-xs bg-white"
                            autoFocus
                          />
                        ) : verifiedProfile.age ? (
                          `${verifiedProfile.age} ${t(currentLanguage, 'yearsUnit')}`
                        ) : (
                          <span className="italic text-slate-400">{t(currentLanguage, 'docNotInDoc')}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {editingField === 'age' ? (
                          <button
                            type="button"
                            onClick={() => commitEditing('age')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditing('age', verifiedProfile.age?.toString() || '')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                          >
                            {t(currentLanguage, 'editBtn')}
                          </button>
                        )}
                      </td>
                    </tr>

                    {/* Domicile State */}
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">
                        {t(currentLanguage, 'docFieldState')}
                      </td>
                      <td className="py-2.5 px-3 text-[#0F2942] font-medium">
                        {editingField === 'state' ? (
                          <select
                            value={editDraft || 'Uttar Pradesh'}
                            onChange={e => setEditDraft(e.target.value)}
                            className="w-full px-2 py-1 border border-emerald-500 rounded text-xs bg-white"
                            autoFocus
                          >
                            {ALL_INDIAN_STATES_CANONICAL.map(st => (
                              <option key={st} value={st}>
                                {getLocalizedState(st, currentLanguage)}
                              </option>
                            ))}
                          </select>
                        ) : verifiedProfile.state ? (
                          getLocalizedState(verifiedProfile.state, currentLanguage)
                        ) : (
                          <span className="italic text-slate-400">{t(currentLanguage, 'docNotInDoc')}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {editingField === 'state' ? (
                          <button
                            type="button"
                            onClick={() => commitEditing('state')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditing('state', verifiedProfile.state || 'Uttar Pradesh')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                          >
                            {t(currentLanguage, 'editBtn')}
                          </button>
                        )}
                      </td>
                    </tr>

                    {/* Annual Family Income */}
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">
                        {t(currentLanguage, 'docFieldIncome')}
                      </td>
                      <td className="py-2.5 px-3 text-[#0F2942] font-medium tabular-nums">
                        {editingField === 'annualFamilyIncome' ? (
                          <input
                            type="number"
                            min="0"
                            step="5000"
                            value={editDraft}
                            onChange={e => setEditDraft(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && commitEditing('annualFamilyIncome')}
                            className="w-36 px-2 py-1 border border-emerald-500 rounded text-xs bg-white"
                            autoFocus
                          />
                        ) : verifiedProfile.annualFamilyIncome !== undefined ? (
                          `₹${verifiedProfile.annualFamilyIncome.toLocaleString('en-IN')}`
                        ) : (
                          <span className="italic text-rose-600 font-bold">{t(currentLanguage, 'docNeedsInput')}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {editingField === 'annualFamilyIncome' ? (
                          <button
                            type="button"
                            onClick={() => commitEditing('annualFamilyIncome')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              startEditing(
                                'annualFamilyIncome',
                                verifiedProfile.annualFamilyIncome?.toString() || '180000'
                              )
                            }
                            className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                          >
                            {verifiedProfile.annualFamilyIncome !== undefined
                              ? t(currentLanguage, 'editBtn')
                              : t(currentLanguage, 'addBtn')}
                          </button>
                        )}
                      </td>
                    </tr>

                    {/* Social Category */}
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">
                        {t(currentLanguage, 'docFieldCategory')}
                      </td>
                      <td className="py-2.5 px-3 text-[#0F2942] font-medium">
                        {editingField === 'casteCategory' ? (
                          <select
                            value={editDraft || 'OBC'}
                            onChange={e => setEditDraft(e.target.value)}
                            className="w-full px-2 py-1 border border-emerald-500 rounded text-xs bg-white"
                            autoFocus
                          >
                            {CASTE_CATEGORIES.map(c => (
                              <option key={c} value={c}>
                                {getLocalizedCategory(c, currentLanguage)}
                              </option>
                            ))}
                          </select>
                        ) : verifiedProfile.casteCategory ? (
                          getLocalizedCategory(verifiedProfile.casteCategory, currentLanguage)
                        ) : (
                          <span className="italic text-rose-600 font-bold">{t(currentLanguage, 'docNeedsInput')}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {editingField === 'casteCategory' ? (
                          <button
                            type="button"
                            onClick={() => commitEditing('casteCategory')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              startEditing('casteCategory', verifiedProfile.casteCategory || 'OBC')
                            }
                            className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                          >
                            {verifiedProfile.casteCategory
                              ? t(currentLanguage, 'editBtn')
                              : t(currentLanguage, 'addBtn')}
                          </button>
                        )}
                      </td>
                    </tr>

                    {/* Course / Occupation */}
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">
                        {t(currentLanguage, 'docFieldCourseOcc')}
                      </td>
                      <td className="py-2.5 px-3 text-[#0F2942] font-medium">
                        {editingField === 'currentCourse' ? (
                          <input
                            type="text"
                            value={editDraft}
                            onChange={e => setEditDraft(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && commitEditing('currentCourse')}
                            className="w-full px-2 py-1 border border-emerald-500 rounded text-xs bg-white"
                            autoFocus
                          />
                        ) : verifiedProfile.currentCourse ? (
                          verifiedProfile.currentCourse
                        ) : verifiedProfile.occupation ? (
                          getLocalizedOccupation(verifiedProfile.occupation, currentLanguage)
                        ) : (
                          <span className="italic text-slate-400">{t(currentLanguage, 'docNotSpecified')}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {editingField === 'currentCourse' ? (
                          <button
                            type="button"
                            onClick={() => commitEditing('currentCourse')}
                            className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              startEditing('currentCourse', verifiedProfile.currentCourse || '')
                            }
                            className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                          >
                            {t(currentLanguage, 'editBtn')}
                          </button>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {extractionResult?.needsClarificationFields && extractionResult.needsClarificationFields.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                  <span className="font-bold">{t(currentLanguage, 'docMissingFromDoc')} </span>
                  {t(currentLanguage, 'docMissingHint', {
                    fields: extractionResult.needsClarificationFields.join(', ')
                  })}
                </div>
              )}

              <label className="flex items-start gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer text-xs text-slate-800">
                <input
                  type="checkbox"
                  checked={hasConfirmedReview}
                  onChange={(e) => setHasConfirmedReview(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span>
                  I have reviewed the extracted values above and confirm they are accurate. (The uploaded document scan has already been discarded from memory.)
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 p-3.5 sm:p-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          {activeStep === 'verify' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setHasConfirmedReview(false);
                  setActiveStep('upload');
                }}
                className="min-h-[40px] px-3.5 py-2 text-xs text-slate-700 hover:text-[#0F2942] bg-white border border-slate-300 rounded-xl cursor-pointer font-semibold"
              >
                ← {t(currentLanguage, 'docUploadDifferent')}
              </button>
              <button
                type="button"
                disabled={!hasConfirmedReview}
                onClick={() => onConfirmProfile(verifiedProfile)}
                className="min-h-[42px] px-5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-2xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <span>{t(currentLanguage, 'confirmEvaluate')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <span className="text-xs text-slate-500">
                {t(currentLanguage, 'docFooterHint')}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {t(currentLanguage, 'close')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
