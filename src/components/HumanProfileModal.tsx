import React from 'react';
import { Persona, LanguageMode } from '../types';
import {
  X,
  ShieldCheck,
  Award,
  Layers,
  Globe2,
  Cpu,
  Zap,
  CheckCircle2,
  ExternalLink,
  Volume2,
  Briefcase,
  GraduationCap,
  Sparkles
} from 'lucide-react';
import { AvatarVoiceSynthesizer } from '../utils/audio';

interface HumanProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  persona: Persona;
  language: LanguageMode;
  onStartCall: () => void;
}

export const HumanProfileModal: React.FC<HumanProfileModalProps> = ({
  isOpen,
  onClose,
  persona,
  language,
  onStartCall
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>{language === 'bn' ? 'অফিসিয়াল হিউম্যান প্রোফাইল ও ইকোসিস্টেম' : 'Official Human Profile & Ecosystem'}</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${persona.avatarTheme.badgeColor}`}>
                {persona.gender === 'female' ? '👩 মেয়ে কণ্ঠ' : '👨 ছেলে কণ্ঠ'}
              </span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Top Banner with Real Photo */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-4 sm:p-6 rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 items-center">
            <div className="md:col-span-4 flex justify-center">
              <div className="relative w-44 sm:w-52 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700">
                {persona.photoUrl && (
                  <img
                    src={persona.photoUrl}
                    alt={persona.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                )}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur border border-slate-700 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified Human</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-8 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                  {language === 'bn' ? persona.bengaliRole : persona.role}
                </span>
                <button
                  onClick={() => AvatarVoiceSynthesizer.previewVoice(persona.gender, language === 'bn' ? 'bn' : 'en')}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all"
                >
                  <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>{language === 'bn' ? 'কণ্ঠ শুনুন (Voice Test)' : 'Test Voice'}</span>
                </button>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                {persona.name}
              </h1>
              <div className="text-base text-slate-400 font-medium">
                {persona.bengaliName}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {language === 'bn' ? persona.bengaliBio : persona.bio}
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={() => {
                    onClose();
                    onStartCall();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-blue-600/30"
                >
                  <Zap className="w-4 h-4" />
                  <span>{language === 'bn' ? `${persona.name}-এর সাথে লাইভ কথা বলুন` : `Speak with ${persona.name}`}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sheikh Farid Specific Fintech Ecosystem Section */}
          {persona.id === 'farid' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-red-400" />
                  <span>The Future Ecosystem — Core Architecture</span>
                </h3>
                <span className="text-xs text-red-400 font-semibold px-2.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/30">
                  25+ Ready Products • 15+ Sectors
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* DeFi Block */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-400">
                    <Zap className="w-4 h-4" />
                    <span>DEFI & LIQUIDITY</span>
                  </div>
                  <h4 className="text-xs font-bold text-white">RUBELBANK</h4>
                  <ul className="text-[11px] text-slate-400 space-y-1">
                    <li>• Crypto Swap & Liquidity Rail</li>
                    <li>• Smart Settlement Layer</li>
                    <li>• Cross-Border Escrow</li>
                  </ul>
                </div>

                {/* Retail & Commerce Block */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                    <Globe2 className="w-4 h-4" />
                    <span>RETAIL & COMMERCE</span>
                  </div>
                  <h4 className="text-xs font-bold text-white">SOHO8 Ecosystem</h4>
                  <ul className="text-[11px] text-slate-400 space-y-1">
                    <li>• Multi-Asset Wallet Layer</li>
                    <li>• POS & Merchant Terminal</li>
                    <li>• Instant QR Payments</li>
                  </ul>
                </div>

                {/* Enterprise Ops Block */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
                    <Cpu className="w-4 h-4" />
                    <span>ENTERPRISE OPS</span>
                  </div>
                  <h4 className="text-xs font-bold text-white">AUTO-LOG Center</h4>
                  <ul className="text-[11px] text-slate-400 space-y-1">
                    <li>• Central Real-time Ledger</li>
                    <li>• Automated Compliance</li>
                    <li>• High-Throughput Engine</li>
                  </ul>
                </div>

                {/* Global Strategy Block */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
                    <Award className="w-4 h-4" />
                    <span>GLOBAL EXPANSION</span>
                  </div>
                  <h4 className="text-xs font-bold text-white">Nepal & Global Strategy</h4>
                  <ul className="text-[11px] text-slate-400 space-y-1">
                    <li>• 50+ Enterprise Clients Target</li>
                    <li>• 15+ Verticals Coverage</li>
                    <li>• Cloud-Ready Architecture</li>
                  </ul>
                </div>
              </div>

              {/* Founder Quote */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-950 border border-red-900/30 text-center">
                <p className="text-xs sm:text-sm text-slate-200 italic">
                  &ldquo;Designed for global scrutiny, deployed in deployment. Designed for philosophy, deployed into local markets.&rdquo;
                </p>
                <div className="text-[11px] text-red-400 font-bold mt-1.5">— Sheikh Farid, SaaS & Fintech Architect</div>
              </div>
            </div>
          )}

          {/* Academic & Skill Highlights for Ayesha / Others */}
          {persona.id !== 'farid' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-400 mb-1">
                  <GraduationCap className="w-4 h-4" />
                  <span>Expertise Area</span>
                </div>
                <p className="text-xs text-slate-300">{persona.bengaliRole}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-1">
                  <Volume2 className="w-4 h-4" />
                  <span>Voice Synthesis</span>
                </div>
                <p className="text-xs text-slate-300">
                  {persona.voiceSettings.voiceLabelBn || (persona.gender === 'female' ? 'মেয়ে কণ্ঠ' : 'ছেলে কণ্ঠ')}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-400 mb-1">
                  <Sparkles className="w-4 h-4" />
                  <span>Interaction Mode</span>
                </div>
                <p className="text-xs text-slate-300">Real-Time Video, Audio & Spatial Vision</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
