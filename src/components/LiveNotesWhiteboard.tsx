import React, { useState } from 'react';
import { WhiteboardItem } from '../types';
import { Edit3, CheckSquare, Code2, Sigma, BookOpen, Trash2, Plus, Download, Sparkles } from 'lucide-react';

interface LiveNotesWhiteboardProps {
  items: WhiteboardItem[];
  onAddItem: (item: Omit<WhiteboardItem, 'id' | 'timestamp'>) => void;
  onRemoveItem: (id: string) => void;
  onClear: () => void;
  personaName: string;
  language: 'en' | 'bn';
}

export const LiveNotesWhiteboard: React.FC<LiveNotesWhiteboardProps> = ({
  items,
  onAddItem,
  onRemoveItem,
  onClear,
  personaName,
  language
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newType, setNewType] = useState<WhiteboardItem['type']>('note');
  const [showAddForm, setShowAddForm] = useState(false);

  const getItemIcon = (type: WhiteboardItem['type']) => {
    switch (type) {
      case 'formula':
        return <Sigma className="w-4 h-4 text-cyan-400" />;
      case 'code':
        return <Code2 className="w-4 h-4 text-purple-400" />;
      case 'action_item':
        return <CheckSquare className="w-4 h-4 text-emerald-400" />;
      case 'summary':
        return <BookOpen className="w-4 h-4 text-amber-400" />;
      default:
        return <Edit3 className="w-4 h-4 text-blue-400" />;
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddItem({
      title: newTitle.trim(),
      content: newContent.trim(),
      type: newType,
      author: 'You'
    });
    setNewTitle('');
    setNewContent('');
    setShowAddForm(false);
  };

  const handleExportText = () => {
    const textContent = items
      .map(
        it =>
          `[${it.type.toUpperCase()}] ${it.title} (by ${it.author} at ${it.timestamp})\n${it.content}\n------------------------`
      )
      .join('\n\n');

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AI_Avatar_Session_Notes_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      id="live-notes-whiteboard"
      className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl"
    >
      {/* Top Header */}
      <div className="p-3 sm:p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
            <Edit3 className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              {language === 'bn' ? 'লাইভ হোয়াইটবোর্ড ও নোটস' : 'Live Whiteboard & Notes'}
            </h3>
            <p className="text-[11px] text-slate-400">
              {language === 'bn' ? `${personaName} এর সাথে যৌথ নোটবুক` : `Collaborative HUD with ${personaName}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {items.length > 0 && (
            <button
              onClick={handleExportText}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
              title="Export Notes as TXT"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}

          {items.length > 0 && (
            <button
              onClick={onClear}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-red-400 hover:text-red-300 text-xs transition-colors"
              title="Clear Whiteboard"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'নোট' : 'Add'}</span>
          </button>
        </div>
      </div>

      {/* Inline Form to Add Item */}
      {showAddForm && (
        <form onSubmit={handleCreate} className="p-3 bg-slate-950 border-b border-slate-800 space-y-2 animate-in fade-in">
          <input
            type="text"
            placeholder={language === 'bn' ? 'নোটের শিরোনাম...' : 'Item title...'}
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
          <textarea
            rows={2}
            placeholder={language === 'bn' ? 'বিস্তারিত টেক্সট, কোড বা ফর্মুলা...' : 'Content, code, or formula...'}
            value={newContent}
            onChange={e => setNewContent(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none font-mono"
          />
          <div className="flex items-center justify-between">
            <select
              value={newType}
              onChange={e => setNewType(e.target.value as any)}
              className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none"
            >
              <option value="note">General Note</option>
              <option value="formula">Math / Physics Formula</option>
              <option value="code">Code Snippet</option>
              <option value="action_item">Action Item</option>
              <option value="summary">Summary</option>
            </select>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-2.5 py-1 bg-slate-800 text-slate-300 text-xs rounded-lg hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-500"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Items Scrollable List */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
            <Sparkles className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-xs font-medium text-slate-400">
              {language === 'bn' ? 'হোয়াইটবোর্ড বর্তমানে খালি' : 'Whiteboard is currently empty'}
            </p>
            <p className="text-[11px] text-slate-600 mt-1 max-w-xs">
              {language === 'bn'
                ? 'এআই অবতারের সাথে কথা বলুন অথবা বই/ডকুমেন্ট স্ক্যান করুন—গুরুত্বপূর্ণ সূত্র ও অ্যাকশন আইটেম স্বয়ংক্রিয়ভাবে এখানে যুক্ত হবে।'
                : 'Speak with your AI Avatar or scan notes—formulas, action items, and summaries will appear here live.'}
            </p>
          </div>
        ) : (
          items.map(item => (
            <div
              key={item.id}
              className="p-3 bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-xl transition-all relative group"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-md bg-slate-900 border border-slate-800">
                    {getItemIcon(item.type)}
                  </span>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{item.title}</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-medium">
                    {item.author} • {item.timestamp}
                  </span>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 rounded transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div
                className={`p-2.5 rounded-lg text-xs leading-relaxed ${
                  item.type === 'formula' || item.type === 'code'
                    ? 'bg-slate-900 font-mono text-cyan-300 border border-cyan-500/20 whitespace-pre-wrap'
                    : item.type === 'action_item'
                    ? 'bg-emerald-950/20 text-emerald-300 border border-emerald-500/20 whitespace-pre-wrap'
                    : 'bg-slate-900/50 text-slate-300 whitespace-pre-wrap'
                }`}
              >
                {item.content}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
