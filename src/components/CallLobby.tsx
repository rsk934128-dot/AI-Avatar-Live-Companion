import React, { useState } from 'react';
import { Persona, DriveFile, LanguageMode, AppUser, VirtualBackground } from '../types';
import { PersonaSelector } from './PersonaSelector';
import { VIRTUAL_BACKGROUNDS } from '../data/backgrounds';
import { AvatarVoiceSynthesizer } from '../utils/audio';
import {
  Video,
  Mic,
  Cloud,
  Sparkles,
  Zap,
  Eye,
  BrainCircuit,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  User,
  LogIn,
  Clock,
  FileText,
  BookOpen,
  Volume2,
  Monitor,
  Layout
} from 'lucide-react';

interface CallLobbyProps {
  selectedPersona: Persona;
  onSelectPersona: (persona: Persona) => void;
  selectedBackground: VirtualBackground;
  onSelectBackground: (bg: VirtualBackground) => void;
  onStartCall: () => void;
  language: LanguageMode;
  activeDriveFile: DriveFile | null;
  onOpenDriveModal: () => void;
  onOpenSSCModal: () => void;
  user: AppUser | null;
  onOpenAuthModal: () => void;
  onOpenProfileDrawer: () => void;
  onOpenHumanProfileModal?: () => void;
}

export const CallLobby: React.FC<CallLobbyProps> = ({
  selectedPersona,
  onSelectPersona,
  selectedBackground,
  onSelectBackground,
  onStartCall,
  language,
  activeDriveFile,
  onOpenDriveModal,
  onOpenSSCModal,
  user,
  onOpenAuthModal,
  onOpenProfileDrawer,
  onOpenHumanProfileModal
}) => {
  return (
    <div id="call-lobby" className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* SSC Science (Class 9-10) Golden A+ Co-Pilot Highlight Card */}
      <div className="w-full rounded-3xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-blue-950/50 border border-amber-500/40 p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 border border-amber-400/40 flex items-center justify-center text-white shadow-lg shadow-amber-500/20 shrink-0">
            <Sparkles className="w-6 h-6 text-yellow-200 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                {language === 'bn' ? 'SSC সায়েন্স (৯ম-১০ম) গোল্ডেন A+ এআই কো-পাইলট' : 'SSC Science (Class 9-10) Golden A+ AI Co-Pilot'}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Physics • Chem • Bio • Math
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {language === 'bn'
                ? 'সকল বই ও গাইডভিত্তিক ১০০% কমন সূত্র, CQ/MCQ সমাধান কৌশল, বোর্ড প্রশ্ন হ্যাক্স ও ক্যামেরা দিয়ে খাতার অঙ্ক চেক।'
                : 'Complete board formulas, CQ & MCQ hacks, test-paper mastery, and real-time camera math checking with Gemini.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            id="lobby-open-ssc-guide-btn"
            onClick={onOpenSSCModal}
            className="flex-1 md:flex-initial px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>{language === 'bn' ? 'সকল বই ও গাইড টিপস খুলুন' : 'Open All Books & Guides'}</span>
          </button>
        </div>
      </div>
      {/* User Auth Persistence Status Banner */}
      {!user ? (
        <div className="w-full rounded-2xl bg-gradient-to-r from-blue-950/60 via-indigo-950/40 to-slate-900 border border-blue-500/30 p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <span>{language === 'bn' ? 'ডাটা ক্লাউডে সেভ রাখতে লগইন করুন' : 'Sign in to save your sessions & notes'}</span>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full">Firebase Auth</span>
              </div>
              <p className="text-[11px] text-slate-400">
                {language === 'bn'
                  ? 'রেজিস্ট্রেশন বা গুগল লগইনের মাধ্যমে আপনার কল হিস্ট্রি, ড্রাইভ ফাইল ও এআই সূত্রগুলো সংরক্ষিত থাকবে।'
                  : 'Keep your video call history, whiteboard equations, and avatar preferences permanently synced.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="lobby-login-prompt-btn"
              onClick={onOpenAuthModal}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'লগইন / রেজিস্ট্রেশন' : 'Sign In / Register'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full rounded-2xl bg-slate-900/80 border border-slate-800 p-3 sm:p-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
              {user.displayName?.slice(0, 1).toUpperCase() || 'U'}
            </div>
            <div className="text-xs text-slate-300">
              <span className="text-slate-400">{language === 'bn' ? 'স্বাগতম, ' : 'Welcome, '}</span>
              <strong className="text-white">{user.displayName || 'User'}</strong>
              <span className="text-emerald-400 text-[11px] ml-2 font-mono">● {language === 'bn' ? 'ক্লাউড সিঙ্ক সক্রিয়' : 'Cloud Sync Active'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="lobby-history-btn"
              onClick={onOpenProfileDrawer}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <span>{language === 'bn' ? 'কল হিস্ট্রি ও নোটস' : 'History & Notes'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Hero Banner with Dynamic Persona Showcase */}
      <div
        className="relative w-full rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 p-6 sm:p-8 shadow-2xl transition-all duration-500"
        style={{
          background: selectedBackground.imageUrl 
            ? `linear-gradient(rgba(15, 23, 42, 0.4), rgba(15, 23, 42, 0.6)), url(${selectedBackground.imageUrl})` 
            : selectedPersona.avatarTheme.studioBg,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        {/* Background Ambient Glow */}
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ background: selectedPersona.avatarTheme.accentColor }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Info Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${selectedPersona.avatarTheme.badgeColor}`}>
                {language === 'bn' ? selectedPersona.bengaliRole : selectedPersona.role}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-300 bg-slate-900/80 px-2.5 py-1 rounded-full border border-slate-800">
                <BrainCircuit className="w-3.5 h-3.5 text-blue-400" />
                <span>Gemini 2.5 Flash Brain</span>
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {selectedPersona.name}
              </h1>
              <div className="flex items-center gap-2 flex-wrap text-sm sm:text-base text-slate-300 font-medium mt-1">
                <span>{selectedPersona.bengaliName}</span>
                <span>•</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 border ${
                  selectedPersona.gender === 'female'
                    ? 'bg-pink-500/20 text-pink-300 border-pink-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                }`}>
                  {language === 'bn'
                    ? (selectedPersona.voiceSettings.voiceLabelBn || (selectedPersona.gender === 'female' ? '👩 মেয়ে কণ্ঠ' : '👨 ছেলে কণ্ঠ'))
                    : (selectedPersona.voiceSettings.voiceLabelEn || (selectedPersona.gender === 'female' ? '👩 Female Voice' : '👨 Male Voice'))}
                </span>
                
                {/* Voice Test Button */}
                <button
                  id="preview-voice-btn"
                  onClick={() => AvatarVoiceSynthesizer.previewVoice(selectedPersona.gender, language === 'bn' ? 'bn' : 'en')}
                  className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                  title="Test Avatar Voice"
                >
                  <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>{language === 'bn' ? 'কণ্ঠ শুনুন (Voice Test)' : 'Test Voice'}</span>
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
              {language === 'bn' ? selectedPersona.bengaliBio : selectedPersona.bio}
            </p>

            {/* Quick Feature Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-xs text-slate-200">
                <Eye className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{language === 'bn' ? 'স্পেশিয়াল ভিশন' : 'Spatial Vision'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-xs text-slate-200">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{language === 'bn' ? 'রিয়েল-টাইম লিপ-সিঙ্ক' : 'Live Lip-Sync'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-xs text-slate-200">
                <Cloud className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{language === 'bn' ? 'গুগল ড্রাইভ সিঙ্ক' : 'Drive OCR Sync'}</span>
              </div>
            </div>

            {/* Start Call CTA Button */}
            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                id="start-video-call-btn"
                onClick={onStartCall}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm flex items-center gap-3 shadow-xl shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Video className="w-5 h-5" />
                <span>
                  {language === 'bn'
                    ? `${selectedPersona.name}-এর সাথে ভিডিও কল শুরু করুন`
                    : `Start HD Video Call with ${selectedPersona.name}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="lobby-drive-select-btn"
                onClick={onOpenDriveModal}
                className={`px-4 py-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 transition-colors ${
                  activeDriveFile
                    ? 'bg-blue-950/80 border-blue-500/50 text-blue-300'
                    : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Cloud className="w-4 h-4 text-blue-400" />
                <span>
                  {activeDriveFile
                    ? `Synced: ${activeDriveFile.name.slice(0, 16)}...`
                    : (language === 'bn' ? 'গুগল ড্রাইভ ফাইল সিলেক্ট করুন' : 'Attach Google Drive File')}
                </span>
              </button>
            </div>
          </div>

          {/* Right Preview Card with Live Human Photo */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 sm:p-5 bg-slate-950/70 rounded-3xl border border-slate-800 text-center shadow-xl">
            <div className="relative w-40 h-48 sm:w-48 sm:h-56 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl flex items-center justify-center mb-3 group">
              {selectedPersona.photoUrl ? (
                <img
                  src={selectedPersona.photoUrl}
                  alt={selectedPersona.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ background: selectedPersona.avatarTheme.studioBg }}
                >
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-inner"
                    style={{ backgroundColor: selectedPersona.avatarTheme.accentColor }}
                  >
                    {selectedPersona.name.slice(0, 2)}
                  </div>
                </div>
              )}
              
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur text-[10px] font-bold text-white border border-slate-700 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-blue-400" />
                <span>{selectedPersona.gender === 'female' ? '👩 হিউম্যান' : '👨 হিউম্যান'}</span>
              </div>

              <div className="absolute bottom-2 right-2 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-950 animate-pulse" />
            </div>

            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">
                {selectedPersona.name} ({selectedPersona.bengaliName})
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {language === 'bn' ? selectedPersona.bengaliRole : selectedPersona.role}
            </p>

            {/* Profile Page Action Button */}
            {onOpenHumanProfileModal && (
              <button
                id="view-human-page-btn"
                onClick={onOpenHumanProfileModal}
                className="mt-2.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-blue-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
              >
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span>{language === 'bn' ? 'মানুষের পেজ ও সম্পূর্ণ প্রোফাইল দেখুন' : 'View Human Page & Profile'}</span>
              </button>
            )}

            <div className="w-full mt-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-left">
              <div className="text-[10px] text-slate-500 uppercase font-semibold mb-1">
                {language === 'bn' ? 'নমুনা প্রশ্ন / বিষয়সমূহ' : 'Sample Prompts'}
              </div>
              <div className="space-y-1">
                {selectedPersona.samplePrompts.slice(0, 2).map((sp, idx) => (
                  <div key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                    <span className="text-blue-400">•</span>
                    <span>{language === 'bn' ? sp.bn : sp.en}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Virtual Background Selection Grid */}
      <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
            <Layout className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="text-sm font-bold text-white">
            {language === 'bn' ? 'স্টেজ এনভায়রনমেন্ট সিলেক্ট করুন' : 'Select Stage Environment'}
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {VIRTUAL_BACKGROUNDS.map((bg) => (
            <button
              key={bg.id}
              onClick={() => onSelectBackground(bg)}
              className={`group relative aspect-video rounded-xl overflow-hidden border-2 transition-all ${
                selectedBackground.id === bg.id 
                  ? 'border-blue-500 ring-2 ring-blue-500/20 scale-[1.02]' 
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {bg.imageUrl ? (
                <img 
                  src={bg.imageUrl} 
                  alt={bg.name}
                  className="w-full h-full object-cover transition-transform group-hover:scale-110"
                />
              ) : (
                <div 
                  className="w-full h-full flex items-center justify-center text-slate-500"
                  style={{ background: selectedPersona.avatarTheme.studioBg }}
                >
                  <Monitor className="w-6 h-6 opacity-30" />
                </div>
              )}
              
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              
              <div className="absolute bottom-1.5 left-2 right-2 text-left">
                <div className="text-[10px] font-bold text-white truncate">
                  {language === 'bn' ? bg.bnName : bg.name}
                </div>
              </div>

              {selectedBackground.id === bg.id && (
                <div className="absolute top-1.5 right-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 fill-blue-400/10" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Persona Selection Grid */}
      <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800">
        <PersonaSelector
          selectedPersonaId={selectedPersona.id}
          onSelectPersona={onSelectPersona}
          language={language}
        />
      </div>

      {/* Architectural Specs & Technical Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase">
            <Mic className="w-4 h-4" />
            <span>{language === 'bn' ? '১. ভয়েস ও এসটিটি ইঞ্জিন' : '1. STT & Voice Synthesis'}</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {language === 'bn'
              ? 'বাংলা ও ইংরেজি দ্বিমুখী স্বয়ংক্রিয় স্পিচ রিকগনিশন এবং প্রাকৃতিক টিটিএস অডিও সংশ্লেষণ।'
              : 'Seamless Web Speech STT for Bengali & English with natural pitch-modulated speech synthesis and live subtitle stream.'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase">
            <Eye className="w-4 h-4" />
            <span>{language === 'bn' ? '২. স্পেশিয়াল ভিশন ও ক্যামেরা' : '2. Spatial Vision & Multimodal'}</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {language === 'bn'
              ? 'ওয়েবক্যাম দিয়ে বইয়ের পৃষ্ঠা, কোড বা শারীরিক অঙ্গভঙ্গি স্ক্যান করে এআই রিয়েল-টাইমে দিকনির্দেশনা প্রদান করে।'
              : 'Inspects textbook notes, screen code, or workout posture via webcam frames with AI spatial feedback.'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase">
            <Cloud className="w-4 h-4" />
            <span>{language === 'bn' ? '৩. গুগল ড্রাইভ ক্লাউড' : '3. Google Drive Cloud Sync'}</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {language === 'bn'
              ? 'গুগল ড্রাইভ থেকে ডকুমেন্টস, রিসার্চ নোটস বা ডায়েট চার্ট সরাসরি এআই কল মেমোরিতে যুক্ত করা যায়।'
              : 'Direct Google Drive workspace integration for real-time document analysis, quizzing, and action logging.'}
          </p>
        </div>
      </div>
    </div>
  );
};
