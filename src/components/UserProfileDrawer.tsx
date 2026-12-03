import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  LogOut,
  Clock,
  FileText,
  Settings,
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers,
  ChevronRight,
  Trash2,
  Copy,
  ExternalLink,
  Shield,
  Video,
  Flame,
  BrainCircuit
} from 'lucide-react';
import { AppUser, UserCallSession, WhiteboardItem, LanguageMode, PersonaId, Persona } from '../types';
import { AuthAPI, UserDataAPI } from '../lib/firebase';
import { PERSONAS } from '../data/personas';

interface UserProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: AppUser;
  onLogout: () => void;
  language: LanguageMode;
  onSelectPersona?: (persona: Persona) => void;
  speechRate?: number;
  onUpdateSpeechRate?: (rate: number) => void;
}

export const UserProfileDrawer: React.FC<UserProfileDrawerProps> = ({
  isOpen,
  onClose,
  user,
  onLogout,
  language,
  onSelectPersona,
  speechRate = 1.0,
  onUpdateSpeechRate
}) => {
  const [activeTab, setActiveTab] = useState<'history' | 'notes' | 'settings'>('history');
  const [callSessions, setCallSessions] = useState<UserCallSession[]>([]);
  const [savedNotes, setSavedNotes] = useState<WhiteboardItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState(user.displayName || '');
  const [isUpdatingName, setIsUpdatingName] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load user sessions and notes
  useEffect(() => {
    if (isOpen && user) {
      setLoading(true);
      Promise.all([
        UserDataAPI.getCallSessions(user.uid),
        UserDataAPI.getWhiteboardNotes(user.uid)
      ]).then(([sessions, notes]) => {
        setCallSessions(sessions);
        setSavedNotes(notes);
        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDisplayName.trim()) return;
    setIsUpdatingName(true);
    try {
      await AuthAPI.updateDisplayName(newDisplayName.trim());
      setIsUpdatingName(false);
    } catch (e) {
      console.error(e);
      setIsUpdatingName(false);
    }
  };

  const handleCopyNote = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteNote = async (noteId: string) => {
    const updated = savedNotes.filter(n => n.id !== noteId);
    setSavedNotes(updated);
    await UserDataAPI.saveWhiteboardNotes(user.uid, updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="user-profile-drawer"
        className="w-full max-w-md h-full bg-slate-950 border-l border-slate-800 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300 relative z-10"
      >
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-base shadow-md">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                user.displayName?.slice(0, 2).toUpperCase() || 'U'
              )}
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                {user.displayName || 'User Profile'}
              </h3>
              <p className="text-xs text-slate-400">
                {user.isAnonymous ? (language === 'bn' ? 'গেস্ট অ্যাকাউন্ট' : 'Guest Account') : user.email}
              </p>
            </div>
          </div>

          <button
            id="close-profile-drawer-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950 px-3 pt-2 gap-1">
          <button
            id="tab-user-history-btn"
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2.5 px-2 text-xs font-semibold rounded-t-xl border-b-2 flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'history'
                ? 'border-blue-500 text-blue-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'কল লগ' : 'Call Logs'}</span>
            {callSessions.length > 0 && (
              <span className="text-[10px] bg-slate-800 px-1.5 py-0.2 rounded-full text-slate-300">
                {callSessions.length}
              </span>
            )}
          </button>

          <button
            id="tab-user-notes-btn"
            onClick={() => setActiveTab('notes')}
            className={`flex-1 py-2.5 px-2 text-xs font-semibold rounded-t-xl border-b-2 flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'notes'
                ? 'border-blue-500 text-blue-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'সেভড নোটস' : 'Saved Notes'}</span>
            {savedNotes.length > 0 && (
              <span className="text-[10px] bg-slate-800 px-1.5 py-0.2 rounded-full text-slate-300">
                {savedNotes.length}
              </span>
            )}
          </button>

          <button
            id="tab-user-settings-btn"
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2.5 px-2 text-xs font-semibold rounded-t-xl border-b-2 flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'settings'
                ? 'border-blue-500 text-blue-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'প্রোফাইল' : 'Profile'}</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* TAB 1: CALL LOGS */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>{language === 'bn' ? 'সংরক্ষিত ভিডিও কল লগসমূহ' : 'Archived Video Call Logs'}</span>
                <span className="text-[11px] text-blue-400 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>Cloud Encrypted</span>
                </span>
              </div>

              {loading ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <span>{language === 'bn' ? 'ডাটা লোড হচ্ছে...' : 'Loading history...'}</span>
                </div>
              ) : callSessions.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
                  <Video className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-300 font-medium">
                    {language === 'bn' ? 'কোনো পূর্ববর্তী কল লগ নেই' : 'No previous call logs found'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {language === 'bn'
                      ? 'এআই অবতারে কল শুরু করলে সেশনের দৈর্ঘ্য ও তথ্য স্বয়ংক্রিয়ভাবে এখানে সেভ থাকবে।'
                      : 'Completed video calls, whiteboard items & OCR analyses will automatically sync here.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {callSessions.map((session) => {
                    const matchedPersona = PERSONAS.find(p => p.id === session.personaId);
                    return (
                      <div
                        key={session.id}
                        className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/30 transition-all space-y-3 shadow-lg"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white shadow-inner"
                              style={{ 
                                backgroundColor: matchedPersona?.avatarTheme.accentColor || '#3b82f6',
                                boxShadow: `0 0 15px ${matchedPersona?.avatarTheme.accentColor}33`
                              }}
                            >
                              {session.personaName.slice(0, 2)}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-white">
                                {session.personaName}
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                                <Calendar className="w-3 h-3" />
                                <span>
                                  {new Date(session.startTime).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right flex flex-col items-end gap-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {Math.floor(session.durationSeconds / 60)}m {session.durationSeconds % 60}s
                            </span>
                          </div>
                        </div>

                        {/* Topics Discussed Section */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 px-1">
                            <BrainCircuit className="w-3 h-3 text-indigo-400" />
                            {language === 'bn' ? 'আলোচিত বিষয়সমূহ' : 'Key Topics Discussed'}
                          </div>
                          <div className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 leading-relaxed italic">
                            {session.topicSummary || (language === 'bn' ? 'কোনো সারাংশ নেই' : 'No discussion summary available.')}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 px-1">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-amber-400" />
                              {session.messagesCount} {language === 'bn' ? 'টি মেসেজ' : 'messages'}
                            </span>
                            {session.whiteboardNotesCount ? (
                              <span className="flex items-center gap-1">
                                <FileText className="w-3 h-3 text-emerald-400" />
                                {session.whiteboardNotesCount} {language === 'bn' ? 'নোটস' : 'notes'}
                              </span>
                            ) : null}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {session.driveFileAttached && (
                              <span className="text-blue-400 flex items-center gap-1 text-[10px] font-medium">
                                <ExternalLink className="w-3 h-3" />
                                <span>Synced</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SAVED WHITEBOARD NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>{language === 'bn' ? 'হোয়াইটবোর্ডে সেভ হওয়া সূত্র ও নোটস' : 'Whiteboard Formulas & Notes'}</span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {savedNotes.length} {language === 'bn' ? 'টি আইটেম' : 'items'}
                </span>
              </div>

              {savedNotes.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
                  <FileText className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-300 font-medium">
                    {language === 'bn' ? 'এখনো কোনো নোট সেভ করা হয়নি' : 'No whiteboard notes saved yet'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {language === 'bn'
                      ? 'ভিডিও কলে এআই যে সূত্র বা সামারি হোয়াইটবোর্ডে লিখবে তা স্বয়ংক্রিয়ভাবে এখানে ক্লাউডে থাকবে।'
                      : 'Formulas and action points generated by avatars during video calls will appear here.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {savedNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30">
                            {note.type}
                          </span>
                          <span className="text-xs font-semibold text-white">{note.title}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleCopyNote(note.id, note.content)}
                            title="Copy text"
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          >
                            {copiedId === note.id ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            title="Delete note"
                            className="p-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <pre className="text-xs text-slate-200 bg-slate-950 p-2.5 rounded-xl font-mono whitespace-pre-wrap overflow-x-auto border border-slate-800">
                        {note.content}
                      </pre>

                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>Author: {note.author}</span>
                        <span>{note.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PROFILE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              {/* Account Details Box */}
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-white uppercase tracking-wider">
                  {language === 'bn' ? 'অ্যাকাউন্ট তথ্য' : 'Account Details'}
                </div>

                <form onSubmit={handleUpdateName} className="space-y-2">
                  <label className="block text-[11px] font-medium text-slate-300">
                    {language === 'bn' ? 'প্রোফাইল নাম পরিবর্তন করুন' : 'Display Name'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="profile-display-name-input"
                      type="text"
                      value={newDisplayName}
                      onChange={e => setNewDisplayName(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                      id="save-profile-name-btn"
                      type="submit"
                      disabled={isUpdatingName}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {isUpdatingName ? '...' : (language === 'bn' ? 'সেভ' : 'Save')}
                    </button>
                  </div>
                </form>

                <div className="pt-2 border-t border-slate-800 space-y-1.5 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>User UID:</span>
                    <span className="font-mono text-[11px] text-slate-300">{user.uid.slice(0, 12)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Auth Type:</span>
                    <span className="text-slate-300">{user.isAnonymous ? 'Guest' : (user.email ? 'Email / Firebase' : 'Google')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Authenticated & Cloud Sync Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Fast Persona Switcher */}
              {onSelectPersona && (
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2.5">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">
                    {language === 'bn' ? 'পছন্দের ডিফল্ট অবতার' : 'Preferred Default Avatar'}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {PERSONAS.map(p => (
                      <button
                        key={p.id}
                        onClick={() => onSelectPersona(p)}
                        className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/50 text-left transition-all flex items-center gap-2"
                      >
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                          style={{ backgroundColor: p.avatarTheme.accentColor }}
                        >
                          {p.name.slice(0, 2)}
                        </div>
                        <div className="overflow-hidden">
                          <div className="text-xs font-semibold text-white truncate">{p.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{language === 'bn' ? p.bengaliRole : p.role}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Voice Dynamics Slider */}
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    {language === 'bn' ? 'কথা বলার গতি' : 'Voice Dynamics'}
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-lg border border-blue-500/20">
                    {speechRate.toFixed(1)}x
                  </span>
                </div>

                <div className="space-y-4 pt-1">
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={speechRate}
                    onChange={(e) => onUpdateSpeechRate?.(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
                    <span>{language === 'bn' ? 'ধীর' : 'Slow'}</span>
                    <span>{language === 'bn' ? 'স্বাভাবিক' : 'Normal'}</span>
                    <span>{language === 'bn' ? 'দ্রুত' : 'Fast'}</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 leading-relaxed italic">
                  {language === 'bn' 
                    ? 'আপনার পছন্দ অনুযায়ী এআই অবতারের কথা বলার গতি এখান থেকে নিয়ন্ত্রণ করুন।' 
                    : 'Adjust how quickly the AI avatar speaks during your video sessions.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Signout Button */}
        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <button
            id="profile-signout-btn"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-800/80 text-red-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{language === 'bn' ? 'লগআউট করুন' : 'Sign Out of AvatarLive'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
