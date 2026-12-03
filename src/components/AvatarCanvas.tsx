import React, { useState } from 'react';
import { Persona, ExpressionType, CameraSpatialMode, LanguageMode, VirtualBackground } from '../types';
import { AvatarFace3D } from './AvatarFace3D';
import { RealisticPhotoAvatar } from './RealisticPhotoAvatar';
import { LatencyIndicator, LatencyMetrics } from './LatencyIndicator';
import { AudioVisualizer } from './AudioVisualizer';
import { Sparkles, Scan, ZoomIn, ZoomOut, Monitor, Eye, Volume2, ShieldCheck, Camera, Image as ImageIcon } from 'lucide-react';

interface AvatarCanvasProps {
  persona: Persona;
  virtualBackground?: VirtualBackground;
  expression: ExpressionType;
  spatialMode: CameraSpatialMode;
  isSpeaking: boolean;
  mouthOpenRatio: number;
  visemeShape: 'rest' | 'A' | 'O' | 'E' | 'M';
  userPointerPos: { x: number; y: number };
  audioActivityLevel: number;
  onSpatialModeChange: (mode: CameraSpatialMode) => void;
  latencyMetrics?: LatencyMetrics;
  language?: LanguageMode;
  onOpenProfileModal?: () => void;
}

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  persona,
  virtualBackground,
  expression,
  spatialMode,
  isSpeaking,
  mouthOpenRatio,
  visemeShape,
  userPointerPos,
  audioActivityLevel,
  onSpatialModeChange,
  latencyMetrics,
  language = 'bn',
  onOpenProfileModal
}) => {
  const [renderMode, setRenderMode] = useState<'photo' | 'vector'>('photo');

  // Emotion badges and icons
  const getEmotionLabel = () => {
    switch (expression) {
      case 'smiling':
        return { text: 'Warm & Receptive', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' };
      case 'thoughtful':
        return { text: 'Analyzing & Formulating', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
      case 'focused':
        return { text: 'Deep Focus & Strategic OCR', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'surprised':
        return { text: 'Insight Discovered', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
      case 'laughing':
        return { text: 'Delighted', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
      case 'talking':
        return { text: 'Speaking in Real-Time', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' };
      default:
        return { text: 'Attentive & Listening', color: 'bg-slate-700/40 text-slate-300 border-slate-600/40' };
    }
  };

  const emotionInfo = getEmotionLabel();

  return (
    <div
      id="avatar-canvas-container"
      className="relative w-full h-full min-h-[380px] lg:min-h-[520px] rounded-2xl overflow-hidden flex flex-col justify-between border border-slate-800 bg-slate-950 shadow-2xl transition-all duration-500"
      style={{
        background: persona.avatarTheme.studioBg
      }}
    >
      {/* Virtual Background / Studio Detail */}
      {virtualBackground?.imageUrl ? (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img 
            src={virtualBackground.imageUrl} 
            alt={virtualBackground.name}
            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[2px]" />
        </div>
      ) : (
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]" />
      )}

      {/* Persona Theme Ambient Glow */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-25 transition-all duration-700"
        style={{ background: persona.avatarTheme.accentColor }}
      />

      {/* Top Left: Persona Info & Real-Time Status */}
      <div className="relative z-20 p-4 sm:p-5 flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div
              className="w-3.5 h-3.5 rounded-full animate-pulse"
              style={{ backgroundColor: isSpeaking ? '#22c55e' : persona.avatarTheme.accentColor }}
            />
            {isSpeaking && (
              <span className="absolute -inset-1 rounded-full bg-green-500/40 animate-ping" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-white font-semibold text-base sm:text-lg tracking-tight">
                {persona.name}
              </h2>
              <span className="text-xs text-slate-400 font-normal">
                ({persona.bengaliName})
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                persona.gender === 'female'
                  ? 'bg-pink-500/20 text-pink-300 border-pink-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
              }`}>
                {language === 'bn'
                  ? (persona.gender === 'female' ? '👩 মেয়ে কণ্ঠ' : '👨 ছেলে কণ্ঠ')
                  : (persona.gender === 'female' ? '👩 Female' : '👨 Male')}
              </span>
              {onOpenProfileModal && (
                <button
                  id="avatar-profile-btn"
                  onClick={onOpenProfileModal}
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 transition-colors"
                >
                  {language === 'bn' ? 'মানুষের পেজ / বায়ো' : 'Human Profile'}
                </button>
              )}
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {persona.role}
            </p>
          </div>
        </div>

        {/* Top Right: Render Mode Switcher & Emotion Pill */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-900/90 p-0.5 rounded-xl border border-slate-800 text-[11px]">
            <button
              onClick={() => setRenderMode('photo')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                renderMode === 'photo'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Camera className="w-3 h-3" />
              <span>{language === 'bn' ? 'রিয়েল ফটো' : 'Real Photo'}</span>
            </button>
            <button
              onClick={() => setRenderMode('vector')}
              className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 transition-all ${
                renderMode === 'vector'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>3D</span>
            </button>
          </div>

          {latencyMetrics && (
            <LatencyIndicator metrics={latencyMetrics} language={language} />
          )}

          {/* Emotion Indicator Pill */}
          <div className={`hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium backdrop-blur-md transition-all ${emotionInfo.color}`}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>{emotionInfo.text}</span>
          </div>
        </div>
      </div>

      {/* Center: Real-Time Animated Avatar Face (Realistic Photo vs 3D Vector) */}
      <div className="relative z-0 flex-1 flex items-center justify-center overflow-hidden py-2 px-2 sm:px-4">
        {renderMode === 'photo' && persona.photoUrl ? (
          <RealisticPhotoAvatar
            persona={persona}
            expression={expression}
            spatialMode={spatialMode}
            isSpeaking={isSpeaking}
            mouthOpenRatio={mouthOpenRatio}
            visemeShape={visemeShape}
            userPointerPos={userPointerPos}
            audioActivityLevel={audioActivityLevel}
          />
        ) : (
          <AvatarFace3D
            persona={persona}
            expression={expression}
            spatialMode={spatialMode}
            isSpeaking={isSpeaking}
            mouthOpenRatio={mouthOpenRatio}
            visemeShape={visemeShape}
            userPointerPos={userPointerPos}
            audioActivityLevel={audioActivityLevel}
          />
        )}
      </div>

      {/* Live Audio Visualizer Waveform Bar */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 w-48 h-12 bg-slate-900/40 backdrop-blur-md rounded-full border border-white/5 flex items-center justify-center px-4 overflow-hidden shadow-2xl">
        <AudioVisualizer 
          activityLevel={audioActivityLevel} 
          isSpeaking={isSpeaking} 
          color={persona.avatarTheme.accentColor} 
          barCount={24}
        />
      </div>

      {/* Bottom Bar: Spatial Camera Control HUD */}
      <div className="relative z-10 p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        {/* Left: Spatial Camera Preset Switches */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          <button
            id="camera-mode-normal"
            onClick={() => onSpatialModeChange('normal')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              spatialMode === 'normal'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Standard Video Call Angle"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Normal</span>
          </button>

          <button
            id="camera-mode-closeup"
            onClick={() => onSpatialModeChange('close-up')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              spatialMode === 'close-up'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Close-Up Eye-to-Eye Engagement"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Close-Up</span>
          </button>

          <button
            id="camera-mode-widedesk"
            onClick={() => onSpatialModeChange('wide-desk')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              spatialMode === 'wide-desk'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Wide Spatial Workspace"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desk Wide</span>
          </button>

          <button
            id="camera-mode-inspectdoc"
            onClick={() => onSpatialModeChange('inspect-document')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              spatialMode === 'inspect-document'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Document & Whiteboard Inspection Angle"
          >
            <Scan className="w-3.5 h-3.5" />
            <span>Inspect</span>
          </button>
        </div>

        {/* Right: Latency & Stream Telemetry */}
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-mono">WebRTC Ultra-HD</span>
          </div>
          <div className="hidden md:flex items-center gap-1 text-[11px] text-slate-500 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80" />
            <span>Live Human Vision</span>
          </div>
        </div>
      </div>
    </div>
  );
};

