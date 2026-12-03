import React, { useEffect, useState, useRef } from 'react';
import { Persona, ExpressionType, CameraSpatialMode } from '../types';
import { Sparkles, Mic, Volume2, ShieldCheck, Eye, Zap } from 'lucide-react';

interface RealisticPhotoAvatarProps {
  persona: Persona;
  expression: ExpressionType;
  spatialMode: CameraSpatialMode;
  isSpeaking: boolean;
  mouthOpenRatio: number;
  visemeShape: 'rest' | 'A' | 'O' | 'E' | 'M';
  userPointerPos: { x: number; y: number }; // -1 to +1
  audioActivityLevel: number;
}

export const RealisticPhotoAvatar: React.FC<RealisticPhotoAvatarProps> = ({
  persona,
  expression,
  spatialMode,
  isSpeaking,
  mouthOpenRatio,
  visemeShape,
  userPointerPos,
  audioActivityLevel
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [headTilt, setHeadTilt] = useState({ x: 0, y: 0 });
  const [breathingPhase, setBreathingPhase] = useState(0);

  // Natural human blinking
  useEffect(() => {
    let blinkTimeout: any;
    const triggerBlink = () => {
      setIsBlinking(true);
      setTimeout(() => {
        setIsBlinking(false);
        const nextBlink = 2200 + Math.random() * 3200;
        blinkTimeout = setTimeout(triggerBlink, nextBlink);
      }, 130);
    };

    blinkTimeout = setTimeout(triggerBlink, 2000);
    return () => clearTimeout(blinkTimeout);
  }, []);

  // Natural breathing & micro head movements following cursor
  useEffect(() => {
    let animId: number;
    let t = 0;
    const loop = () => {
      t += 0.035;
      setBreathingPhase(t);
      const targetX = userPointerPos.x * 5 + Math.sin(t * 0.7) * 1.2;
      const targetY = userPointerPos.y * 4 + Math.cos(t * 0.5) * 0.9;
      setHeadTilt(prev => ({
        x: prev.x + (targetX - prev.x) * 0.08,
        y: prev.y + (targetY - prev.y) * 0.08
      }));
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [userPointerPos]);

  // Spatial camera transformation
  const getCameraClass = () => {
    switch (spatialMode) {
      case 'close-up':
        return 'scale-115 translate-y-3';
      case 'wide-desk':
        return 'scale-95 translate-y-0';
      case 'inspect-document':
        return 'scale-105 -translate-x-4 translate-y-1';
      case 'normal':
      default:
        return 'scale-100 translate-y-0';
    }
  };

  // Lip-sync math
  const effectiveMouthRatio = isSpeaking
    ? Math.max(0.18, mouthOpenRatio || audioActivityLevel * 0.85)
    : (expression === 'smiling' || expression === 'laughing' ? 0.22 : 0.04);

  const jawDropPx = effectiveMouthRatio * 14;
  const mouthWidthPercent = visemeShape === 'O' ? 70 : visemeShape === 'E' ? 115 : 100;

  // Eyebrow and smile emotion transform
  const getEmotionFilter = () => {
    switch (expression) {
      case 'smiling':
      case 'laughing':
        return 'brightness-105 contrast-105 saturate-110';
      case 'thoughtful':
        return 'brightness-95 contrast-105';
      case 'focused':
        return 'contrast-110 saturate-105';
      case 'surprised':
        return 'brightness-110';
      default:
        return 'brightness-100 contrast-100';
    }
  };

  return (
    <div className={`relative w-full h-full flex items-center justify-center transition-transform duration-500 ease-out ${getCameraClass()}`}>
      {/* Studio Lighting Glow Behind Portrait */}
      <div
        className="absolute w-72 sm:w-96 h-72 sm:h-96 rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${persona.avatarTheme.accentColor} 0%, transparent 70%)`,
          transform: `translate(${headTilt.x * 2}px, ${headTilt.y * 2}px)`
        }}
      />

      {/* Main Realistic Human Portrait Container */}
      <div
        className="relative max-w-sm sm:max-w-md w-full aspect-[3/4] max-h-[460px] sm:max-h-[540px] rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-700/60 bg-slate-950 transition-all duration-300"
        style={{
          transform: `perspective(1000px) rotateY(${headTilt.x * 0.6}deg) rotateX(${-headTilt.y * 0.6}deg) translateY(${Math.sin(breathingPhase * 0.8) * 2}px)`
        }}
      >
        {/* Real Photo Image */}
        {persona.photoUrl ? (
          <div className="relative w-full h-full overflow-hidden select-none">
            <img
              src={persona.photoUrl}
              alt={persona.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-top transition-all duration-200 ${getEmotionFilter()}`}
              style={{
                transform: `scale(${1 + Math.sin(breathingPhase * 0.8) * 0.008}) translateY(${headTilt.y * 0.3}px) translateX(${headTilt.x * 0.3}px)`
              }}
            />

            {/* Realistic Eye Blink Overlay */}
            {isBlinking && (
              <div className="absolute inset-0 pointer-events-none bg-slate-950/15 backdrop-blur-[0.5px] transition-opacity duration-100" />
            )}

            {/* Dynamic Real-time Mouth Lip-Sync & Viseme Overlay */}
            {isSpeaking && (
              <div
                className="absolute left-1/2 -translate-x-1/2 pointer-events-none transition-all duration-75 ease-out"
                style={{
                  top: persona.id === 'farid' ? '54%' : persona.id === 'kabir' ? '56%' : '57%',
                  width: `${34 * (mouthWidthPercent / 100)}px`,
                  height: `${Math.max(6, jawDropPx * 1.6)}px`,
                  transform: `translateX(-50%) translateY(${headTilt.y * 0.3}px)`,
                }}
              >
                {/* Lip Shape & Shadowing */}
                <div
                  className="w-full h-full rounded-full border border-red-950/40 bg-gradient-to-b from-[#2a0e12] via-[#1a0508] to-[#450a0a] shadow-inner flex items-center justify-center overflow-hidden transition-all duration-75"
                  style={{
                    borderRadius: visemeShape === 'O' ? '9999px' : '40% 40% 50% 50%',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.4)',
                    opacity: Math.min(1, effectiveMouthRatio * 1.8 + 0.3)
                  }}
                >
                  {/* Teeth Bar */}
                  {effectiveMouthRatio > 0.35 && (
                    <div
                      className="absolute top-0.5 w-3/4 h-1.5 bg-gradient-to-b from-white to-slate-200 rounded-b-sm opacity-90 shadow-sm"
                      style={{ transform: `scaleX(${visemeShape === 'E' ? 1.1 : 0.85})` }}
                    />
                  )}
                  {/* Tongue Accent */}
                  {effectiveMouthRatio > 0.45 && (
                    <div
                      className="absolute bottom-0 w-1/2 h-1.5 bg-rose-500/80 rounded-t-full blur-[0.3px]"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Real-time Cinematic Vignette and Studio Rim Lighting */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-950/90 via-transparent to-black/20" />
            <div
              className="absolute inset-0 pointer-events-none border border-white/10 rounded-3xl"
              style={{
                boxShadow: `inset 0 0 40px ${persona.avatarTheme.accentColor}25`
              }}
            />

            {/* Founder / Mentor Verification Badge */}
            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-lg text-[11px] font-semibold text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{persona.gender === 'female' ? '👩 লাইভ হিউম্যান অবতার' : '👨 লাইভ হিউম্যান অবতার'}</span>
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            </div>

            {/* Speaking Status Pill */}
            {isSpeaking && (
              <div className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-pulse shadow-lg">
                <Volume2 className="w-3.5 h-3.5" />
                <span>{persona.gender === 'female' ? 'মেয়ে কণ্ঠ সক্রিয়' : 'ছেলে কণ্ঠ সক্রিয়'}</span>
              </div>
            )}

            {/* Bottom Floating Info Strip */}
            <div className="absolute bottom-3 inset-x-3 p-3 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-slate-800 flex items-center justify-between gap-2 shadow-xl">
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-white tracking-tight">{persona.name}</h3>
                  <span className="text-xs text-slate-400 font-medium">({persona.bengaliName})</span>
                </div>
                <p className="text-[11px] text-blue-400 line-clamp-1 font-medium mt-0.5">
                  {persona.bengaliRole}
                </p>
              </div>

              {/* Visual Voice Wave */}
              <div className="flex items-center gap-0.5 px-2 py-1 bg-slate-900 rounded-lg border border-slate-800 shrink-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1 rounded-full bg-gradient-to-t from-blue-500 to-cyan-400 transition-all duration-75"
                    style={{
                      height: isSpeaking
                        ? `${Math.max(4, Math.sin(breathingPhase * 4 + i) * 14 * effectiveMouthRatio + 6)}px`
                        : '4px',
                      opacity: isSpeaking ? 1 : 0.4
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
