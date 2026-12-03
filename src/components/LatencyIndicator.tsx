import React, { useState, useEffect } from 'react';
import { Activity, Wifi, Zap, Server, Mic, Radio, ChevronDown, CheckCircle2, ShieldCheck, ArrowUpDown } from 'lucide-react';
import { LanguageMode } from '../types';

export interface LatencyMetrics {
  roundTripMs: number;
  signalingMs: number;
  sttMs: number;
  geminiInferenceMs: number;
  ttsSynthesisMs: number;
  jitterMs: number;
  packetLoss: number;
  protocol: 'WebRTC' | 'WebSocket (WSS)' | 'Live DataChannel';
  status: 'optimal' | 'good' | 'fair' | 'degraded';
  lastUpdated: number;
}

interface LatencyIndicatorProps {
  metrics: LatencyMetrics;
  language: LanguageMode;
  compact?: boolean;
}

export const LatencyIndicator: React.FC<LatencyIndicatorProps> = ({
  metrics,
  language,
  compact = false
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // Status color helpers
  const getStatusColor = (status: LatencyMetrics['status']) => {
    switch (status) {
      case 'optimal':
        return {
          dot: 'bg-emerald-400',
          text: 'text-emerald-400',
          badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
          label: language === 'bn' ? 'অতি দ্রুত (Ultra Low)' : 'Ultra Fast'
        };
      case 'good':
        return {
          dot: 'bg-cyan-400',
          text: 'text-cyan-400',
          badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
          label: language === 'bn' ? 'চমৎকার (Live RTC)' : 'Optimal RTC'
        };
      case 'fair':
        return {
          dot: 'bg-amber-400',
          text: 'text-amber-400',
          badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          label: language === 'bn' ? 'মাঝারি (Moderate)' : 'Moderate'
        };
      default:
        return {
          dot: 'bg-red-400',
          text: 'text-red-400',
          badge: 'bg-red-500/15 text-red-300 border-red-500/30',
          label: language === 'bn' ? 'ধীরগতি (High Latency)' : 'High Latency'
        };
    }
  };

  const statusStyle = getStatusColor(metrics.status);

  return (
    <div className="relative inline-block text-left">
      {/* Compact Interactive Trigger Button */}
      <button
        id="latency-indicator-badge"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="Click to view real-time WebSocket & WebRTC stream latency breakdown"
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-md transition-all hover:scale-[1.02] active:scale-[0.98] ${statusStyle.badge} shadow-sm group`}
      >
        <span className="relative flex h-2 w-2">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${statusStyle.dot}`} />
          <span className={`relative inline-flex rounded-full h-2 w-2 ${statusStyle.dot}`} />
        </span>

        <Activity className="w-3 h-3 text-slate-300 group-hover:text-white transition-colors" />

        <span className="font-mono text-[11px] font-semibold text-white">
          {metrics.roundTripMs} ms
        </span>

        {!compact && (
          <span className="hidden sm:inline text-[10px] text-slate-300 font-medium ml-0.5 opacity-90">
            {metrics.protocol}
          </span>
        )}

        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Expanded Latency Diagnostic Popover */}
      {isOpen && (
        <>
          {/* Backdrop click dismisser */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          <div
            id="latency-breakdown-popover"
            className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-slate-950/95 backdrop-blur-xl border border-slate-800 rounded-2xl p-4 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-3 text-xs"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-600/20 text-blue-400">
                  <Wifi className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">
                    {language === 'bn' ? 'রিয়েল-টাইম লেটেন্সি মেট্রিক্স' : 'Live Stream Latency'}
                  </h4>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {metrics.protocol} • WebRTC Audio & Viseme Channel
                  </div>
                </div>
              </div>

              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusStyle.badge}`}>
                {statusStyle.label}
              </span>
            </div>

            {/* Total Roundtrip Highlight Card */}
            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">
                  {language === 'bn' ? 'মোট রেসপন্স টাইম (STT → AI → TTS)' : 'Total Speech-to-Response Turnaround'}
                </div>
                <div className="text-base font-extrabold text-white font-mono flex items-baseline gap-1 mt-0.5">
                  <span>{metrics.roundTripMs}</span>
                  <span className="text-xs font-normal text-slate-400">ms</span>
                </div>
              </div>
              <div className="w-12 h-6 flex items-end gap-0.5 bg-slate-950 p-1 rounded-md border border-slate-800">
                <div className="w-2 rounded-sm bg-blue-500" style={{ height: '40%' }} />
                <div className="w-2 rounded-sm bg-indigo-500" style={{ height: '70%' }} />
                <div className="w-2 rounded-sm bg-purple-500" style={{ height: '55%' }} />
                <div className="w-2 rounded-sm bg-emerald-400" style={{ height: '90%' }} />
              </div>
            </div>

            {/* Granular Pipeline Breakdown */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                {language === 'bn' ? 'পাইপলাইন ব্রেকডাউন' : 'Pipeline Timing'}
              </div>

              {/* 1. WebRTC / WS Transport */}
              <div className="flex items-center justify-between text-slate-300 py-1 border-b border-slate-900">
                <div className="flex items-center gap-1.5">
                  <Radio className="w-3 h-3 text-cyan-400" />
                  <span>{language === 'bn' ? 'WebRTC / WSS সিগন্যালিং' : 'WebRTC/WS Transport'}</span>
                </div>
                <span className="font-mono font-semibold text-cyan-300">{metrics.signalingMs} ms</span>
              </div>

              {/* 2. Speech-to-Text Transcription */}
              <div className="flex items-center justify-between text-slate-300 py-1 border-b border-slate-900">
                <div className="flex items-center gap-1.5">
                  <Mic className="w-3 h-3 text-blue-400" />
                  <span>{language === 'bn' ? 'স্পিচ রিকগনিশন (STT)' : 'Speech-to-Text (STT)'}</span>
                </div>
                <span className="font-mono font-semibold text-blue-300">{metrics.sttMs} ms</span>
              </div>

              {/* 3. Gemini 3.7 Flash Inference */}
              <div className="flex items-center justify-between text-slate-300 py-1 border-b border-slate-900">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span>{language === 'bn' ? 'Gemini 3.7 Flash ইনফ্যারেন্স' : 'Gemini 3.7 Flash'}</span>
                </div>
                <span className="font-mono font-semibold text-amber-300">{metrics.geminiInferenceMs} ms</span>
              </div>

              {/* 4. TTS Audio & Viseme Synthesis */}
              <div className="flex items-center justify-between text-slate-300 py-1 border-b border-slate-900">
                <div className="flex items-center gap-1.5">
                  <Server className="w-3 h-3 text-purple-400" />
                  <span>{language === 'bn' ? 'লিপ-সিঙ্ক ও অডিও সিন্থেসিস' : 'TTS Viseme Synthesis'}</span>
                </div>
                <span className="font-mono font-semibold text-purple-300">{metrics.ttsSynthesisMs} ms</span>
              </div>
            </div>

            {/* Quality stats footer */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <div className="flex items-center gap-1">
                <span className="text-emerald-400">●</span>
                <span>Loss: {metrics.packetLoss.toFixed(1)}%</span>
              </div>
              <div className="flex items-center gap-1">
                <ArrowUpDown className="w-3 h-3 text-slate-400" />
                <span>Jitter: {metrics.jitterMs} ms</span>
              </div>
              <div className="flex items-center gap-1 text-slate-300">
                <ShieldCheck className="w-3 h-3 text-blue-400" />
                <span>Opus 48kHz</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
