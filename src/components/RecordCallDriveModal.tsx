import React, { useState, useEffect } from 'react';
import {
  X,
  Cloud,
  CheckCircle2,
  AlertCircle,
  Download,
  Copy,
  ExternalLink,
  FileText,
  Clock,
  User,
  Sparkles,
  Loader2,
  ShieldCheck,
  Share2
} from 'lucide-react';
import { LanguageMode, AppUser } from '../types';
import {
  TranscriptData,
  generateTranscriptText,
  uploadTranscriptToDrive,
  downloadTranscriptLocally,
  DriveUploadResult
} from '../lib/drive';
import { AuthAPI } from '../lib/firebase';

interface RecordCallDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  transcriptData: TranscriptData | null;
  user?: AppUser | null;
  language: LanguageMode;
  autoUpload?: boolean;
}

export const RecordCallDriveModal: React.FC<RecordCallDriveModalProps> = ({
  isOpen,
  onClose,
  transcriptData,
  user,
  language,
  autoUpload = false
}) => {
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [fileName, setFileName] = useState('');
  const [transcriptContent, setTranscriptContent] = useState('');
  const [uploadedResult, setUploadedResult] = useState<DriveUploadResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'summary' | 'full_text'>('summary');

  useEffect(() => {
    if (isOpen && transcriptData) {
      const sanitizedPersona = transcriptData.persona.name.replace(/[^a-zA-Z0-9_-]/g, '_');
      const now = new Date(transcriptData.endTime || Date.now());
      const dateStr = now.toISOString().slice(0, 10);
      const timeStr = `${now.getHours().toString().padStart(2, '0')}-${now.getMinutes().toString().padStart(2, '0')}`;
      const defaultName = `AI_Transcript_${sanitizedPersona}_${dateStr}_${timeStr}.txt`;

      setFileName(defaultName);
      const text = generateTranscriptText(transcriptData);
      setTranscriptContent(text);
      setUploadedResult(null);
      setErrorMessage(null);

      if (autoUpload) {
        handleUploadToDrive(defaultName, text);
      } else {
        setStatus('idle');
      }
    }
  }, [isOpen, transcriptData]);

  if (!isOpen || !transcriptData) return null;

  const handleUploadToDrive = async (overrideName?: string, overrideText?: string) => {
    const targetName = overrideName || fileName || 'AI_Call_Transcript.txt';
    const targetContent = overrideText || transcriptContent;

    setStatus('uploading');
    setErrorMessage(null);

    try {
      // 1. Get access token or prompt Google sign-in
      let token = await AuthAPI.getGoogleAccessToken();
      if (!token) {
        token = await AuthAPI.requestGoogleDriveToken();
      }

      if (!token) {
        throw new Error('Google Drive access token could not be obtained.');
      }

      // 2. Upload transcript to Google Drive
      const result = await uploadTranscriptToDrive(targetName, targetContent, token);
      setUploadedResult(result);
      setStatus('success');
    } catch (err: any) {
      console.error('Google Drive Upload Error:', err);
      setErrorMessage(err.message || 'Failed to save transcript to Google Drive.');
      setStatus('error');
    }
  };

  const handleCopyTranscript = () => {
    navigator.clipboard.writeText(transcriptContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    downloadTranscriptLocally(fileName, transcriptContent);
  };

  const durationMin = Math.floor(transcriptData.durationSeconds / 60);
  const durationSec = transcriptData.durationSeconds % 60;
  const durationStr = `${durationMin}m ${durationSec}s`;

  return (
    <div
      id="record-call-drive-modal"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
              <Cloud className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {language === 'bn' ? 'কল রেকর্ডিং ও গুগল ড্রাইভ ট্রান্সক্রিপ্ট' : 'Call Recording & Google Drive Transcript'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Google Drive
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'আপনার ভিডিও কলের সম্পূর্ণ কথোপকথন গুগল ড্রাইভে টেক্সট ডকুমেন্ট হিসেবে সংরক্ষিত হচ্ছে'
                  : 'Saves conversation transcript, speaker timestamps, and takeaways to Google Drive'}
              </p>
            </div>
          </div>

          <button
            id="close-record-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-4 sm:p-6 space-y-4 max-h-[72vh] overflow-y-auto">
          {/* Status Alert Banner */}
          {status === 'uploading' && (
            <div className="p-4 rounded-2xl bg-blue-950/50 border border-blue-500/40 flex items-center gap-3 animate-pulse">
              <Loader2 className="w-6 h-6 text-blue-400 animate-spin flex-shrink-0" />
              <div>
                <h4 className="text-xs sm:text-sm font-semibold text-blue-200">
                  {language === 'bn' ? 'গুগল ড্রাইভে আপলোড হচ্ছে...' : 'Uploading transcript to Google Drive...'}
                </h4>
                <p className="text-[11px] text-blue-300/80">
                  {language === 'bn'
                    ? 'টেক্সট ফাইল প্রস্তুত করে আপনার ড্রাইভে নিরাপদে সংরক্ষণ করা হচ্ছে।'
                    : 'Creating text document and saving securely into your Google Drive files.'}
                </p>
              </div>
            </div>
          )}

          {status === 'success' && uploadedResult && (
            <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-emerald-200">
                    {language === 'bn' ? 'গুগল ড্রাইভে সফলভাবে সংরক্ষিত হয়েছে!' : 'Successfully Saved to Google Drive!'}
                  </h4>
                  <p className="text-[11px] text-emerald-300/80 truncate max-w-xs sm:max-w-md">
                    {uploadedResult.name}
                  </p>
                </div>
              </div>

              {uploadedResult.webViewLink && (
                <a
                  id="open-in-google-drive-btn"
                  href={uploadedResult.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-600/20 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'ড্রাইভে খুলুন' : 'Open in Google Drive'}</span>
                </a>
              )}
            </div>
          )}

          {status === 'error' && (
            <div className="p-4 rounded-2xl bg-red-950/50 border border-red-500/40 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-xs sm:text-sm font-semibold text-red-200">
                  {language === 'bn' ? 'ড্রাইভে সেভ করতে সমস্যা হয়েছে' : 'Google Drive Save Failed'}
                </h4>
                <p className="text-[11px] text-red-300/90 mt-0.5">
                  {errorMessage || (language === 'bn' ? 'অনুগ্রহ করে আবার চেষ্টা করুন বা লোকাল কপি ডাউনলোড করুন।' : 'Please retry Google authentication or download local .txt copy.')}
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    id="retry-drive-upload-btn"
                    onClick={() => handleUploadToDrive()}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors"
                  >
                    {language === 'bn' ? 'পুনরায় চেষ্টা করুন' : 'Retry Drive Upload'}
                  </button>
                  <button
                    id="download-fallback-btn"
                    onClick={handleDownloadFile}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'লোকাল ডাউনলোড' : 'Download Locally'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Session Overview Card */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-semibold">
                  {language === 'bn' ? 'এআই সঙ্গী' : 'AI Companion'}
                </div>
                <div className="text-xs font-bold text-white mt-0.5 truncate">
                  {transcriptData.persona.name}
                </div>
                <div className="text-[10px] text-slate-400">
                  {transcriptData.persona.bengaliName}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-slate-500 uppercase font-semibold">
                  {language === 'bn' ? 'কল সময়কাল' : 'Call Duration'}
                </div>
                <div className="text-xs font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{durationStr}</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  {transcriptData.messages.length} {language === 'bn' ? 'টি মেসেজ' : 'messages'}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-slate-500 uppercase font-semibold">
                  {language === 'bn' ? 'ব্যবহারকারী' : 'Participant'}
                </div>
                <div className="text-xs font-bold text-blue-400 mt-0.5 truncate flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>{user?.displayName || 'Guest User'}</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {user?.email || 'Guest Session'}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-slate-500 uppercase font-semibold">
                  {language === 'bn' ? 'হোয়াইটবোর্ড নোট' : 'Board Notes'}
                </div>
                <div className="text-xs font-bold text-amber-400 mt-0.5">
                  {transcriptData.whiteboardItems?.length || 0} {language === 'bn' ? 'টি কি-পয়েন্ট' : 'takeaways'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'bn' ? 'স্বয়ংক্রিয় সারাংশ' : 'Auto summarized'}
                </div>
              </div>
            </div>

            {/* Editable File Name */}
            <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center gap-2">
              <label className="text-xs font-medium text-slate-400 whitespace-nowrap">
                {language === 'bn' ? 'ফাইলের নাম:' : 'File Name:'}
              </label>
              <div className="flex-1 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <input
                  type="text"
                  value={fileName}
                  onChange={e => setFileName(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                  placeholder="AI_Transcript.txt"
                />
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'summary'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {language === 'bn' ? 'সারাংশ ও বার্তা' : 'Summary & Messages'}
            </button>
            <button
              onClick={() => setActiveTab('full_text')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'full_text'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {language === 'bn' ? 'সম্পূর্ণ টেক্সট প্রিভিউ (.txt)' : 'Full Text Preview (.txt)'}
            </button>
          </div>

          {/* Tab 1: Structured Summary & Message Log */}
          {activeTab === 'summary' && (
            <div className="space-y-3">
              {/* Whiteboard Highlights */}
              {transcriptData.whiteboardItems && transcriptData.whiteboardItems.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'হোয়াইটবোর্ড ও গুরুত্বপূর্ণ সিদ্ধান্তসমূহ' : 'Whiteboard Key Takeaways'}</span>
                  </div>
                  <div className="space-y-1.5">
                    {transcriptData.whiteboardItems.map((item, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
                        <div className="font-semibold text-slate-200">{item.title}</div>
                        <div className="text-slate-400 mt-0.5 text-[11px] whitespace-pre-wrap">{item.content}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Stream Preview */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 max-h-52 overflow-y-auto space-y-2">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {language === 'bn' ? 'কথোপকথন লগ' : 'Conversation Flow'}
                </div>
                {transcriptData.messages.map((m, idx) => (
                  <div key={idx} className="text-xs p-2 rounded-lg bg-slate-900/90 border border-slate-800/80">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                      <span className="font-semibold text-slate-300">
                        {m.role === 'user' ? (user?.displayName || 'You') : `${transcriptData.persona.name} (${transcriptData.persona.bengaliName})`}
                      </span>
                      <span>{m.timestamp}</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{m.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Raw Formatted .txt Document Preview */}
          {activeTab === 'full_text' && (
            <div className="relative">
              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-64 overflow-y-auto leading-relaxed">
                {transcriptContent}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="modal-copy-btn"
              onClick={handleCopyTranscript}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
            >
              {isCopied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopied ? (language === 'bn' ? 'কপি হয়েছে' : 'Copied') : (language === 'bn' ? 'কপি টেক্সট' : 'Copy')}</span>
            </button>

            <button
              id="modal-download-txt-btn"
              onClick={handleDownloadFile}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>{language === 'bn' ? '.txt ডাউনলোড' : 'Download .txt'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {status !== 'success' && (
              <button
                id="modal-save-to-drive-action-btn"
                onClick={() => handleUploadToDrive()}
                disabled={status === 'uploading'}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all"
              >
                {status === 'uploading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'bn' ? 'সংরক্ষিত হচ্ছে...' : 'Saving to Drive...'}</span>
                  </>
                ) : (
                  <>
                    <Cloud className="w-4 h-4" />
                    <span>{language === 'bn' ? 'গুগল ড্রাইভে সেভ করুন' : 'Save to Google Drive'}</span>
                  </>
                )}
              </button>
            )}

            {status === 'success' && (
              <button
                id="modal-done-btn"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-emerald-600/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'bn' ? 'সম্পন্ন' : 'Done'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
