import React, { useState } from 'react';
import { SSC_SCIENCE_GUIDE, SSC_A_PLUS_GOLDEN_TIPS } from '../data/sscScienceData';
import { DriveFile, LanguageMode } from '../types';
import {
  BookOpen,
  Sparkles,
  Award,
  ChevronRight,
  Calculator,
  Atom,
  Dna,
  Zap,
  CheckCircle2,
  Share2,
  Flame,
  Lightbulb,
  X,
  Copy,
  Check
} from 'lucide-react';

interface SSCCoPilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDriveFile: (file: DriveFile) => void;
  language: LanguageMode;
  onSendPromptToAvatar?: (prompt: string) => void;
}

export const SSCCoPilotModal: React.FC<SSCCoPilotModalProps> = ({
  isOpen,
  onClose,
  onSelectDriveFile,
  language,
  onSendPromptToAvatar
}) => {
  const [activeSubject, setActiveSubject] = useState<'physics' | 'chemistry' | 'biology' | 'higherMath' | 'tips'>('physics');
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleAttachSubjectDoc = (subjectKey: string) => {
    let fileName = 'SSC_Science_Guide.gdoc';
    let content = '';

    if (subjectKey === 'physics') {
      fileName = 'SSC_Physics_Class_9_10_MasterGuide.gdoc';
      content = SSC_SCIENCE_GUIDE.physics.map(p => `【${p.chapter}】\nসূত্রসমূহ: ${p.keyFormulas.join(', ')}\nসিকিউ টিপস: ${p.cqTips.join('\n')}\nএমসিকিউ ট্রিকস: ${p.mcqTricks.join('\n')}`).join('\n\n');
    } else if (subjectKey === 'chemistry') {
      fileName = 'SSC_Chemistry_Class_9_10_MasterGuide.gdoc';
      content = SSC_SCIENCE_GUIDE.chemistry.map(p => `【${p.chapter}】\nসূত্রসমূহ: ${p.keyFormulas.join(', ')}\nসিকিউ টিপস: ${p.cqTips.join('\n')}\nএমসিকিউ ট্রিকস: ${p.mcqTricks.join('\n')}`).join('\n\n');
    } else if (subjectKey === 'biology') {
      fileName = 'SSC_Biology_Class_9_10_MasterGuide.gdoc';
      content = SSC_SCIENCE_GUIDE.biology.map(p => `【${p.chapter}】\nমূল কনসেপ্ট: ${p.keyFormulas.join(', ')}\nসিকিউ টিপস: ${p.cqTips.join('\n')}\nএমসিকিউ ট্রিকস: ${p.mcqTricks.join('\n')}`).join('\n\n');
    } else if (subjectKey === 'higherMath') {
      fileName = 'SSC_Higher_Math_Class_9_10_MasterGuide.gdoc';
      content = SSC_SCIENCE_GUIDE.higherMath.map(p => `【${p.chapter}】\nসূত্রসমূহ: ${p.keyFormulas.join(', ')}\nসিকিউ টিপস: ${p.cqTips.join('\n')}\nএমসিকিউ ট্রিকস: ${p.mcqTricks.join('\n')}`).join('\n\n');
    } else {
      fileName = 'SSC_Science_A_Plus_Golden_Routine.gdoc';
      content = SSC_A_PLUS_GOLDEN_TIPS.map(t => `${t.title}\n${t.points.join('\n')}`).join('\n\n');
    }

    const driveDoc: DriveFile = {
      id: `ssc-doc-${subjectKey}-${Date.now()}`,
      name: fileName,
      mimeType: 'application/vnd.google-apps.document',
      size: `${(content.length / 1024).toFixed(1)} KB`,
      iconType: 'document',
      lastModified: 'Just now',
      tags: ['SSC 9-10', 'Science', 'A+ Guide', subjectKey.toUpperCase()],
      contentPreview: content
    };

    onSelectDriveFile(driveDoc);
    onClose();
  };

  return (
    <div
      id="ssc-copilot-modal-overlay"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        id="ssc-copilot-modal-container"
        className="w-full max-w-5xl max-h-[90vh] bg-slate-900 border border-blue-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 border border-blue-400/30 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 shrink-0">
              <Sparkles className="w-6 h-6 text-yellow-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  {language === 'bn' ? 'SSC বিজ্ঞান বিভাগ (৯ম-১০ম) এ+ মাস্টার কো-পাইলট' : 'SSC Science (Class 9-10) A+ Master Co-Pilot'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  Golden A+ Target
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {language === 'bn'
                  ? 'পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান ও উচ্চতর গণিতের সকল অধ্যায়ের বোর্ড সূত্র, গাইডলাইন, CQ/MCQ ট্রিকস ও এআই টিউটরিং।'
                  : 'Complete curriculum formulas, CQ & MCQ hacks, board questions prep, and AI vision tutoring for Physics, Chem, Bio & Math.'}
              </p>
            </div>
          </div>

          <button
            id="close-ssc-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveSubject('physics')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 ${
              activeSubject === 'physics'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <Zap className="w-4 h-4 text-blue-300" />
            <span>{language === 'bn' ? 'পদার্থবিজ্ঞান (Physics)' : 'Physics'}</span>
          </button>

          <button
            onClick={() => setActiveSubject('chemistry')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 ${
              activeSubject === 'chemistry'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <Atom className="w-4 h-4 text-emerald-300" />
            <span>{language === 'bn' ? 'রসায়ন (Chemistry)' : 'Chemistry'}</span>
          </button>

          <button
            onClick={() => setActiveSubject('biology')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 ${
              activeSubject === 'biology'
                ? 'bg-pink-600 text-white shadow-md shadow-pink-600/30'
                : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <Dna className="w-4 h-4 text-pink-300" />
            <span>{language === 'bn' ? 'জীববিজ্ঞান (Biology)' : 'Biology'}</span>
          </button>

          <button
            onClick={() => setActiveSubject('higherMath')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 ${
              activeSubject === 'higherMath'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <Calculator className="w-4 h-4 text-purple-300" />
            <span>{language === 'bn' ? 'উচ্চতর গণিত (Higher Math)' : 'Higher Math'}</span>
          </button>

          <button
            onClick={() => setActiveSubject('tips')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 ${
              activeSubject === 'tips'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-300" />
            <span>{language === 'bn' ? 'এ+ গোল্ডেন রুটিন ও টিপস' : 'A+ Strategy & Routine'}</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-slate-900/60">
          {activeSubject === 'tips' ? (
            /* Golden A+ Master Tips */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 border border-amber-500/30 flex items-start gap-3">
                <Lightbulb className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {language === 'bn' ? 'এসএসসি পরীক্ষায় জিপিএ ৫.০০ (গোল্ডেন এ+) অর্জনের মৌলিক রোডম্যাপ' : 'SSC Science Golden A+ Complete Roadmap'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    বোর্ড পরীক্ষায় সিকিউ (CQ) ৭০% ও এমসিকিউ (MCQ) ৩০% এর নম্বর বণ্টনে পূর্ণ নম্বর অর্জনের বিশেষ গাইডলাইন।
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SSC_A_PLUS_GOLDEN_TIPS.map((tip, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                    <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <Award className="w-4 h-4" />
                      {tip.title}
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {tip.points.map((p, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-slate-300">
                  <strong className="text-white">এআই অবতারের সাথে রুটিন সিঙ্ক করুন:</strong> আপনার প্রতিদিনের স্টাডি শিডিউল ড. আয়েশার হোয়াইটবোর্ডে নিয়ে আসুন।
                </div>
                <button
                  onClick={() => handleAttachSubjectDoc('tips')}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow transition-all whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>ড্রাইভে সেভ ও এআই কল-এ শেয়ার</span>
                </button>
              </div>
            </div>
          ) : (
            /* Subject Chapters & Formulas */
            <div className="space-y-5">
              {/* Top Banner Action */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {activeSubject === 'physics' && 'পদার্থবিজ্ঞান - অধ্যায়ভিত্তিক সূত্র ও সিকিউ হ্যাক্স'}
                      {activeSubject === 'chemistry' && 'রসায়ন - পর্যায় সারণি, মোলের গণনা ও সমীকরণ'}
                      {activeSubject === 'biology' && 'জীববিজ্ঞান - চিত্র, সাইকেল ও জিনতত্ত্ব'}
                      {activeSubject === 'higherMath' && 'উচ্চতর গণিত - বীজগণিত, অসীম ধারা ও স্থানাঙ্ক জ্যামিতি'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      ক্লাস ৯-১০ ও এসএসসি ২০২৬/২০২৭ স্পেশাল সুপার শর্টকাট।
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleAttachSubjectDoc(activeSubject)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md transition-all whitespace-nowrap self-stretch sm:self-auto justify-center"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>এই বিষয়ের গাইড এআই অবতারকে দিন</span>
                </button>
              </div>

              {/* Chapter Cards */}
              <div className="space-y-4">
                {SSC_SCIENCE_GUIDE[activeSubject]?.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all space-y-4 shadow-sm"
                  >
                    {/* Chapter Header */}
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md">
                          {item.subject}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white mt-1">
                          {item.chapter}
                        </h4>
                      </div>

                      <button
                        onClick={() => {
                          const promptText = `${item.subject} এর ${item.chapter} থেকে সবচেয়ে গুরুত্বপূর্ণ ১টি গাণিতিক সিকিউ এবং তার সমাধান আমাকে হোয়াইটবোর্ডে লিখে বুঝিয়ে দিন।`;
                          if (onSendPromptToAvatar) {
                            onSendPromptToAvatar(promptText);
                          }
                          handleAttachSubjectDoc(activeSubject);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-blue-300 hover:text-blue-200 flex items-center gap-1 transition-all"
                      >
                        <Sparkles className="w-3 h-3 text-yellow-400" />
                        <span>এআই দিয়ে সমাধান চান</span>
                      </button>
                    </div>

                    {/* Key Formulas & Rules */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wide flex items-center gap-1.5">
                        <Calculator className="w-3.5 h-3.5 text-blue-400" />
                        <span>১০০% প্রয়োজনীয় বোর্ড সূত্রসমূহ (Key Formulas):</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {item.keyFormulas.map((f, fIdx) => (
                          <div
                            key={fIdx}
                            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                          >
                            <span className="font-mono text-xs text-emerald-300 font-semibold">{f}</span>
                            <button
                              onClick={() => handleCopyText(f, `${idx}-${fIdx}`)}
                              className="p-1 text-slate-500 hover:text-slate-300 transition-colors"
                              title="Copy formula"
                            >
                              {copiedIndex === `${idx}-${fIdx}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CQ & MCQ Hacks Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      {/* CQ Tips */}
                      <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-500/20 space-y-1.5">
                        <div className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                          <span>CQ পরীক্ষার পূর্ণ নম্বর তোলার হ্যাক্স:</span>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {item.cqTips.map((cq, cIdx) => (
                            <li key={cIdx} className="flex items-start gap-1.5">
                              <span className="text-blue-400 font-bold">•</span>
                              <span>{cq}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* MCQ Tricks */}
                      <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/20 space-y-1.5">
                        <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-purple-400" />
                          <span>MCQ ১০ সেকেন্ডে সলভ করার শর্টকাট:</span>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {item.mcqTricks.map((mcq, mIdx) => (
                            <li key={mIdx} className="flex items-start gap-1.5">
                              <span className="text-purple-400 font-bold">•</span>
                              <span>{mcq}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* High yield note */}
                    <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        <strong className="text-slate-200">বোর্ড হাইলাইটস: </strong>
                        {item.highYieldNotes}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
