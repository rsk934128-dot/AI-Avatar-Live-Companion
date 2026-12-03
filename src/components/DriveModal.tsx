import React, { useState } from 'react';
import { DriveFile } from '../types';
import { INITIAL_DRIVE_FILES } from '../data/personas';
import { FileText, FileSpreadsheet, FileCode, CheckCircle, Search, Plus, ExternalLink, X, Cloud, Lock, Sparkles } from 'lucide-react';

interface DriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (file: DriveFile) => void;
  selectedFile: DriveFile | null;
  language: 'en' | 'bn';
}

export const DriveModal: React.FC<DriveModalProps> = ({
  isOpen,
  onClose,
  onSelectFile,
  selectedFile,
  language
}) => {
  const [files, setFiles] = useState<DriveFile[]>(INITIAL_DRIVE_FILES);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'workspace' | 'custom'>('workspace');
  const [previewFile, setPreviewFile] = useState<DriveFile | null>(selectedFile || INITIAL_DRIVE_FILES[0]);

  // Custom quick document state
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocContent, setNewDocContent] = useState('');

  if (!isOpen) return null;

  const filteredFiles = files.filter(f =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getFileIcon = (iconType: string) => {
    switch (iconType) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-400" />;
      case 'spreadsheet':
        return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
      case 'notes':
        return <FileCode className="w-5 h-5 text-amber-400" />;
      default:
        return <FileText className="w-5 h-5 text-blue-400" />;
    }
  };

  const handleCreateCustomDoc = () => {
    if (!newDocTitle.trim() || !newDocContent.trim()) return;
    const newFile: DriveFile = {
      id: `custom-${Date.now()}`,
      name: newDocTitle.trim().endsWith('.gdoc') ? newDocTitle.trim() : `${newDocTitle.trim()}.gdoc`,
      mimeType: 'application/vnd.google-apps.document',
      size: `${(newDocContent.length / 1024).toFixed(1)} KB`,
      iconType: 'document',
      lastModified: 'Just now',
      tags: ['Custom', 'User Note'],
      contentPreview: newDocContent.trim()
    };
    setFiles([newFile, ...files]);
    setPreviewFile(newFile);
    setNewDocTitle('');
    setNewDocContent('');
    setActiveTab('workspace');
  };

  return (
    <div
      id="drive-modal-overlay"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="drive-modal-container"
        className="w-full max-w-4xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
              <Cloud className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  {language === 'bn' ? 'গুগল ড্রাইভ ফাইল ইন্টিগ্রেশন' : 'Google Drive Workspace Sync'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {language === 'bn' ? 'সংযুক্ত' : 'Connected'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'আপনার ডকুমেন্টস ও লেকচার নোটস এআই অবতারের সাথে শেয়ার করুন'
                  : 'Select research notes, strategy documents, or study sheets for the AI avatar to analyze live'}
              </p>
            </div>
          </div>

          <button
            id="close-drive-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher & Search */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('workspace')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'workspace'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'bn' ? 'ড্রাইভ ফাইল তালিকা' : 'Drive Files'}
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                activeTab === 'custom'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'নতুন নোট যুক্ত করুন' : 'New Note/File'}</span>
            </button>
          </div>

          {activeTab === 'workspace' && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={language === 'bn' ? 'ফাইল বা ট্যাগ দিয়ে খুঁজুন...' : 'Search drive files...'}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[360px]">
          {activeTab === 'workspace' ? (
            <>
              {/* File List Column */}
              <div className="md:col-span-6 border-r border-slate-800 overflow-y-auto p-3 space-y-2">
                {filteredFiles.map(file => {
                  const isSelected = selectedFile?.id === file.id;
                  const isPreviewing = previewFile?.id === file.id;
                  return (
                    <div
                      key={file.id}
                      onClick={() => setPreviewFile(file)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isPreviewing
                          ? 'bg-blue-600/10 border-blue-500/50 shadow-md'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 mt-0.5">
                            {getFileIcon(file.iconType)}
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-white line-clamp-1">
                              {file.name}
                            </h4>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <span>{file.size}</span>
                              <span>•</span>
                              <span>{file.lastModified}</span>
                            </div>
                          </div>
                        </div>

                        {isSelected && (
                          <span className="shrink-0 px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-md text-[10px] font-medium flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {language === 'bn' ? 'সিলেক্টেড' : 'Active'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {file.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 bg-slate-900 text-slate-400 rounded text-[10px] border border-slate-800"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* File Preview Column */}
              <div className="md:col-span-6 p-4 flex flex-col justify-between bg-slate-950/50 overflow-y-auto">
                {previewFile ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-white">{previewFile.name}</h3>
                        <p className="text-xs text-slate-400">{previewFile.size} • Google Drive Cloud</p>
                      </div>
                      <span className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                        {getFileIcon(previewFile.iconType)}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
                      {previewFile.contentPreview}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
                    {language === 'bn' ? 'ডকুমেন্ট প্রিভিউ দেখতে ফাইল সিলেক্ট করুন' : 'Select a file to inspect preview'}
                  </div>
                )}

                {previewFile && (
                  <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2">
                    <button
                      id="attach-file-to-avatar-btn"
                      onClick={() => {
                        onSelectFile(previewFile);
                        onClose();
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
                    >
                      <Sparkles className="w-4 h-4 text-yellow-300" />
                      <span>
                        {language === 'bn'
                          ? `"${previewFile.name.slice(0, 18)}..." এআই অবতারের সাথে শেয়ার করুন`
                          : `Sync "${previewFile.name.slice(0, 20)}..." with Avatar`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Create Custom Note Tab */
            <div className="md:col-span-12 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white">
                  {language === 'bn' ? 'নতুন নোট বা শিখন উপাদান তৈরি করুন' : 'Add Custom Document / Study Note'}
                </h3>
                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-1">
                    {language === 'bn' ? 'ফাইল নাম (উদা: Physics_Formula.gdoc)' : 'File Name'}
                  </label>
                  <input
                    type="text"
                    value={newDocTitle}
                    onChange={e => setNewDocTitle(e.target.value)}
                    placeholder="E.g., Midterm_Study_Guide.gdoc"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-1">
                    {language === 'bn' ? 'ডকুমেন্টের টেক্সট বা সারাংশ' : 'Document Content / Study Notes'}
                  </label>
                  <textarea
                    rows={6}
                    value={newDocContent}
                    onChange={e => setNewDocContent(e.target.value)}
                    placeholder={
                      language === 'bn'
                        ? 'এখানে যে কোনো টেক্সট, অঙ্ক, মিটিং নোটস লিখুন যা এআই রিড করবে...'
                        : 'Type or paste research summary, equations, or meeting notes for the AI to analyze...'
                    }
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  onClick={() => setActiveTab('workspace')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition-colors"
                >
                  {language === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  onClick={handleCreateCustomDoc}
                  disabled={!newDocTitle.trim() || !newDocContent.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'bn' ? 'ড্রাইভে সংরক্ষণ ও সিঙ্ক' : 'Save to Drive & Sync'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
