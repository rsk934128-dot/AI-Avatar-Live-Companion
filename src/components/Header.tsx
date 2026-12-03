import React from 'react';
import { Video, Globe, Cloud, Sparkles, ShieldCheck, User, LogIn, Clock, BookOpen, Award } from 'lucide-react';
import { LanguageMode, DriveFile, AppUser } from '../types';

interface HeaderProps {
  language: LanguageMode;
  onToggleLanguage: () => void;
  onOpenDriveModal: () => void;
  onOpenSSCModal: () => void;
  activeDriveFile: DriveFile | null;
  isInCall: boolean;
  user: AppUser | null;
  onOpenAuthModal: () => void;
  onOpenProfileDrawer: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onToggleLanguage,
  onOpenDriveModal,
  onOpenSSCModal,
  activeDriveFile,
  isInCall,
  user,
  onOpenAuthModal,
  onOpenProfileDrawer
}) => {
  return (
    <header className="w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-30">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
          <Video className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>AvatarLive</span>
              <span className="text-[11px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30 font-medium">
                Spatial AI
              </span>
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            {language === 'bn'
              ? 'রিয়েল-টাইম এআই ভিডিও অবতার ও এসএসসি সায়েন্স কো-পাইলট'
              : 'Real-Time Multimodal AI Video Avatar & SSC Science Co-Pilot'}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* SSC 9-10 Science Co-Pilot Quick Button */}
        <button
          id="header-ssc-copilot-btn"
          onClick={onOpenSSCModal}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/40 text-amber-300 hover:text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm group"
        >
          <Award className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
          <span className="hidden sm:inline">
            {language === 'bn' ? 'SSC সায়েন্স A+ গাইড' : 'SSC Science A+'}
          </span>
          <span className="sm:hidden">SSC A+</span>
        </button>

        {/* Drive Sync Button */}
        <button
          id="header-drive-btn"
          onClick={onOpenDriveModal}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-2 transition-all ${
            activeDriveFile
              ? 'bg-blue-950/60 border-blue-500/50 text-blue-300 hover:bg-blue-900/60'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Cloud className="w-4 h-4 text-blue-400" />
          <span className="hidden md:inline">
            {activeDriveFile
              ? `${activeDriveFile.name.slice(0, 14)}...`
              : (language === 'bn' ? 'গুগল ড্রাইভ' : 'Google Drive')}
          </span>
          {activeDriveFile && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>

        {/* Language Toggle */}
        <button
          id="header-lang-toggle"
          onClick={onToggleLanguage}
          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 transition-colors"
          title="Toggle Language"
        >
          <Globe className="w-3.5 h-3.5 text-slate-400" />
          <span>{language === 'en' ? 'English' : 'বাংলা'}</span>
        </button>

        {/* Firebase User Profile / Auth Button */}
        {user ? (
          <button
            id="header-user-profile-btn"
            onClick={onOpenProfileDrawer}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500/60 text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm group"
          >
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-[10px] font-bold text-white">
              {user.displayName ? user.displayName.slice(0, 1).toUpperCase() : 'U'}
            </div>
            <span className="max-w-[100px] truncate hidden sm:inline text-xs font-semibold text-slate-200 group-hover:text-blue-300">
              {user.displayName || 'Profile'}
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Firebase Synced" />
          </button>
        ) : (
          <button
            id="header-login-btn"
            onClick={onOpenAuthModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-xs font-bold text-white shadow-md shadow-blue-600/30 transition-all"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'লগইন / সাইন আপ' : 'Sign In'}</span>
          </button>
        )}

        {/* Call Status Indicator */}
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 font-mono">
          <span className={`w-2 h-2 rounded-full ${isInCall ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
          <span>{isInCall ? 'Live Call' : 'Standby'}</span>
        </div>
      </div>
    </header>
  );
};

