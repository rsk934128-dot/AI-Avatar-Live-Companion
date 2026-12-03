import React, { useEffect, useState, useRef } from 'react';
import { Persona, ExpressionType, CameraSpatialMode } from '../types';

interface AvatarFace3DProps {
  persona: Persona;
  expression: ExpressionType;
  spatialMode: CameraSpatialMode;
  isSpeaking: boolean;
  mouthOpenRatio: number;
  visemeShape: 'rest' | 'A' | 'O' | 'E' | 'M';
  userPointerPos: { x: number; y: number }; // normalized -1 to +1
  audioActivityLevel: number;
}

export const AvatarFace3D: React.FC<AvatarFace3DProps> = ({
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
  const [idleTime, setIdleTime] = useState(0);

  // Randomized realistic blinking
  useEffect(() => {
    let blinkTimeout: any;
    const triggerBlink = () => {
      setIsBlinking(true);
      setTimeout(() => {
        setIsBlinking(false);
        const nextBlinkDelay = 2500 + Math.random() * 3500;
        blinkTimeout = setTimeout(triggerBlink, nextBlinkDelay);
      }, 140);
    };

    blinkTimeout = setTimeout(triggerBlink, 2000);
    return () => clearTimeout(blinkTimeout);
  }, []);

  // Idle natural breathing & micro head tilts
  useEffect(() => {
    let animId: number;
    let t = 0;
    const loop = () => {
      t += 0.03;
      setIdleTime(t);
      // smooth interpolation of head tilt towards pointer + slight natural breathing sway
      const targetX = userPointerPos.x * 6 + Math.sin(t * 0.8) * 1.5;
      const targetY = userPointerPos.y * 5 + Math.cos(t * 0.6) * 1.2;
      setHeadTilt(prev => ({
        x: prev.x + (targetX - prev.x) * 0.08,
        y: prev.y + (targetY - prev.y) * 0.08
      }));
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [userPointerPos]);

  // Spatial camera transformation matrix
  const getCameraStyle = () => {
    switch (spatialMode) {
      case 'close-up':
        return 'scale-125 translate-y-4';
      case 'wide-desk':
        return 'scale-90 translate-y-0';
      case 'inspect-document':
        return 'scale-110 -translate-x-6 translate-y-2';
      case 'normal':
      default:
        return 'scale-100 translate-y-0';
    }
  };

  // Eyebrow and eye positioning based on emotion
  const getEyebrowOffset = () => {
    switch (expression) {
      case 'surprised':
        return { left: -8, right: -8, rotL: -6, rotR: 6 };
      case 'thoughtful':
        return { left: -5, right: 2, rotL: -4, rotR: 8 };
      case 'focused':
        return { left: 4, right: 4, rotL: 5, rotR: -5 };
      case 'smiling':
      case 'laughing':
        return { left: -2, right: -2, rotL: 2, rotR: -2 };
      default:
        return { left: 0, right: 0, rotL: 0, rotR: 0 };
    }
  };

  const eyebrowOffset = getEyebrowOffset();

  // Eye pupil tracking coordinates (clamped)
  const eyePupilX = Math.max(-5, Math.min(5, userPointerPos.x * 5));
  const eyePupilY = Math.max(-4, Math.min(4, userPointerPos.y * 4));

  // Mouth SVG rendering parameters based on viseme shape and openness
  const renderMouthPath = () => {
    const effectiveRatio = isSpeaking ? Math.max(0.2, mouthOpenRatio) : (expression === 'smiling' || expression === 'laughing' ? 0.25 : 0.05);
    const h = 8 + effectiveRatio * 28;
    const w = visemeShape === 'O' ? 22 : visemeShape === 'E' ? 44 : 36;
    const curve = expression === 'smiling' || expression === 'laughing' ? 8 : expression === 'thoughtful' ? -2 : 2;

    if (visemeShape === 'O') {
      return (
        <g id="mouth-viseme-o">
          <ellipse cx="200" cy="272" rx={w / 2} ry={h / 2} fill="#3f1d1d" stroke="#881337" strokeWidth="2.5" />
          <ellipse cx="200" cy="276" rx={w / 3} ry={h / 3} fill="#e11d48" opacity="0.6" />
        </g>
      );
    }

    if (isSpeaking && effectiveRatio > 0.25) {
      return (
        <g id="mouth-viseme-speaking">
          {/* Outer open mouth */}
          <path
            d={`M ${200 - w / 2} 266 Q 200 ${264 - curve} ${200 + w / 2} 266 Q 200 ${266 + h} ${200 - w / 2} 266 Z`}
            fill="#380e15"
            stroke="#9f1239"
            strokeWidth="2"
          />
          {/* Upper teeth */}
          <path
            d={`M ${200 - w / 2.5} 266 Q 200 268 ${200 + w / 2.5} 266 Q 200 272 ${200 - w / 2.5} 266 Z`}
            fill="#ffffff"
            opacity="0.9"
          />
          {/* Tongue */}
          <ellipse cx="200" cy={268 + h * 0.45} rx={w / 3} ry={h / 3.5} fill="#f43f5e" opacity="0.85" />
          {/* Upper lip highlight */}
          <path
            d={`M ${200 - w / 2} 266 Q 200 ${263 - curve} ${200 + w / 2} 266`}
            fill="none"
            stroke="#e11d48"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Lower lip highlight */}
          <path
            d={`M ${200 - w / 2.2} ${266 + h * 0.85} Q 200 ${268 + h} ${200 + w / 2.2} ${266 + h * 0.85}`}
            fill="none"
            stroke="#be123c"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    // Closed / Smiling resting mouth
    const smileDepth = (expression === 'smiling' || expression === 'laughing') ? 12 : 3;
    return (
      <g id="mouth-resting">
        {/* Upper lip */}
        <path
          d={`M 182 268 Q 200 ${266 - smileDepth * 0.3} 218 268 Q 200 ${270 + smileDepth} 182 268 Z`}
          fill="#be123c"
          opacity="0.4"
        />
        {/* Main smile line */}
        <path
          d={`M 180 267 Q 200 ${268 + smileDepth} 220 267`}
          fill="none"
          stroke="#9f1239"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Subtle dimple shadow */}
        {expression === 'smiling' && (
          <>
            <circle cx="178" cy="265" r="1.5" fill="#881337" opacity="0.6" />
            <circle cx="222" cy="265" r="1.5" fill="#881337" opacity="0.6" />
          </>
        )}
      </g>
    );
  };

  const breathingSway = Math.sin(idleTime * 1.8) * 1.5;

  return (
    <div
      id="avatar-3d-viewport"
      className={`relative w-full h-full flex items-center justify-center transition-transform duration-700 ease-out ${getCameraStyle()}`}
      style={{
        transform: `perspective(900px) rotateY(${headTilt.x * 0.7}deg) rotateX(${-headTilt.y * 0.7}deg)`
      }}
    >
      {/* Studio Lighting Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none rounded-2xl"
        style={{
          background: `radial-gradient(circle at ${50 + headTilt.x * 2}% ${35 + headTilt.y * 2}%, ${persona.avatarTheme.accentColor}25 0%, transparent 65%)`
        }}
      />

      {/* SVG Face Container */}
      <svg
        viewBox="0 0 400 420"
        className="w-full max-w-[420px] h-auto drop-shadow-2xl select-none"
        style={{
          transform: `translateY(${breathingSway}px)`
        }}
      >
        <defs>
          {/* Skin Gradient */}
          <radialGradient id={`skinGrad-${persona.id}`} cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#ffeedb" />
            <stop offset="60%" stopColor={persona.avatarTheme.skinColor} />
            <stop offset="100%" stopColor="#9a5a2a" stopOpacity="0.8" />
          </radialGradient>

          {/* Hair Gradient */}
          <linearGradient id={`hairGrad-${persona.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={persona.avatarTheme.hairColor} />
            <stop offset="60%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Clothing Gradient */}
          <linearGradient id={`clothingGrad-${persona.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={persona.avatarTheme.clothingColor} />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Eye Iris Gradient */}
          <radialGradient id="irisGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="60%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#082f49" />
          </radialGradient>

          {/* Shadow Filter */}
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* --- BODY & SHOULDERS --- */}
        <g id="avatar-body">
          {/* Shoulders / Torso */}
          <path
            d="M 100 370 C 100 325, 145 305, 200 305 C 255 305, 300 325, 300 370 L 320 420 L 80 420 Z"
            fill={`url(#clothingGrad-${persona.id})`}
            filter="url(#softShadow)"
          />

          {/* Neck */}
          <path
            d="M 172 260 L 172 315 C 172 324, 228 324, 228 315 L 228 260 Z"
            fill={persona.avatarTheme.skinColor}
          />
          {/* Neck Shadow */}
          <path
            d="M 172 260 C 185 278, 215 278, 228 260 L 228 274 C 215 288, 185 288, 172 274 Z"
            fill="#000000"
            opacity="0.22"
          />

          {/* Collar / Accessories */}
          {persona.avatarTheme.accessories === 'tie' && (
            <g id="accessory-tie">
              <path d="M 188 310 L 212 310 L 208 380 L 200 395 L 192 380 Z" fill="#047857" stroke="#065f46" strokeWidth="2" />
              <polygon points="190,305 210,305 205,320 195,320" fill="#065f46" />
            </g>
          )}

          {persona.avatarTheme.accessories === 'sweatband' && (
            <g id="accessory-sweatband">
              <path d="M 170 315 Q 200 330 230 315" stroke="#f59e0b" strokeWidth="6" fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>

        {/* --- HEAD & FACE --- */}
        <g
          id="avatar-head"
          style={{
            transform: `translate(${headTilt.x * 0.8}px, ${headTilt.y * 0.8}px)`
          }}
        >
          {/* Back Hair Layer */}
          <path
            d="M 125 180 C 115 100, 160 55, 200 55 C 240 55, 285 100, 275 180 C 285 240, 270 290, 255 310 L 145 310 C 130 290, 115 240, 125 180 Z"
            fill={`url(#hairGrad-${persona.id})`}
          />

          {/* Ears */}
          <ellipse cx="132" cy="205" rx="14" ry="22" fill={persona.avatarTheme.skinColor} />
          <ellipse cx="132" cy="205" rx="8" ry="14" fill="#a16207" opacity="0.3" />
          <ellipse cx="268" cy="205" rx="14" ry="22" fill={persona.avatarTheme.skinColor} />
          <ellipse cx="268" cy="205" rx="8" ry="14" fill="#a16207" opacity="0.3" />

          {/* Face Base */}
          <path
            d="M 136 175 C 136 110, 162 90, 200 90 C 238 90, 264 110, 264 175 C 264 235, 235 285, 200 285 C 165 285, 136 235, 136 175 Z"
            fill={`url(#skinGrad-${persona.id})`}
            filter="url(#softShadow)"
          />

          {/* Cheek Blushes (Warmth) */}
          <ellipse cx="155" cy="225" rx="16" ry="9" fill="#f43f5e" opacity="0.18" />
          <ellipse cx="245" cy="225" rx="16" ry="9" fill="#f43f5e" opacity="0.18" />

          {/* --- EYEBROWS --- */}
          <g id="eyebrows">
            {/* Left Eyebrow */}
            <path
              d={`M 152 ${160 + eyebrowOffset.left} Q 170 ${153 + eyebrowOffset.left} 185 ${162 + eyebrowOffset.left}`}
              fill="none"
              stroke={persona.avatarTheme.hairColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${eyebrowOffset.rotL} 168 158)`}
            />
            {/* Right Eyebrow */}
            <path
              d={`M 215 ${162 + eyebrowOffset.right} Q 230 ${153 + eyebrowOffset.right} 248 ${160 + eyebrowOffset.right}`}
              fill="none"
              stroke={persona.avatarTheme.hairColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${eyebrowOffset.rotR} 232 158)`}
            />
          </g>

          {/* --- EYES --- */}
          <g id="eyes">
            {/* Left Eye */}
            <g id="left-eye">
              {isBlinking ? (
                <path d="M 152 188 Q 168 194 184 188" stroke="#334155" strokeWidth="3" fill="none" strokeLinecap="round" />
              ) : (
                <>
                  <ellipse cx="168" cy="186" rx="16" ry="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                  {/* Iris */}
                  <g style={{ transform: `translate(${eyePupilX}px, ${eyePupilY}px)` }}>
                    <circle cx="168" cy="186" r="6.5" fill="url(#irisGrad)" />
                    {/* Pupil */}
                    <circle cx="168" cy="186" r="3.5" fill="#0f172a" />
                    {/* Glint */}
                    <circle cx="166" cy="184" r="1.8" fill="#ffffff" />
                  </g>
                  {/* Eyelid Upper Stroke */}
                  <path d="M 152 184 Q 168 175 184 184" stroke="#475569" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                </>
              )}
            </g>

            {/* Right Eye */}
            <g id="right-eye">
              {isBlinking ? (
                <path d="M 216 188 Q 232 194 248 188" stroke="#334155" strokeWidth="3" fill="none" strokeLinecap="round" />
              ) : (
                <>
                  <ellipse cx="232" cy="186" rx="16" ry="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                  {/* Iris */}
                  <g style={{ transform: `translate(${eyePupilX}px, ${eyePupilY}px)` }}>
                    <circle cx="232" cy="186" r="6.5" fill="url(#irisGrad)" />
                    {/* Pupil */}
                    <circle cx="232" cy="186" r="3.5" fill="#0f172a" />
                    {/* Glint */}
                    <circle cx="230" cy="184" r="1.8" fill="#ffffff" />
                  </g>
                  {/* Eyelid Upper Stroke */}
                  <path d="M 216 184 Q 232 175 248 184" stroke="#475569" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                </>
              )}
            </g>
          </g>

          {/* --- NOSE --- */}
          <g id="nose">
            <path
              d="M 197 186 Q 199 216 195 228 Q 200 232 205 228"
              fill="none"
              stroke="#b45309"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.6"
            />
            {/* Nostril shadows */}
            <circle cx="193" cy="229" r="1.5" fill="#78350f" opacity="0.5" />
            <circle cx="207" cy="229" r="1.5" fill="#78350f" opacity="0.5" />
          </g>

          {/* --- MOUTH & LIP-SYNC --- */}
          <g id="mouth-container">
            {renderMouthPath()}
          </g>

          {/* --- ACCESSORIES --- */}
          {/* Glasses for Dr. Ayesha */}
          {persona.avatarTheme.accessories === 'glasses' && (
            <g id="accessory-glasses">
              {/* Left Lens */}
              <rect x="148" y="172" width="40" height="28" rx="8" fill="rgba(255,255,255,0.12)" stroke="#1e293b" strokeWidth="3" />
              {/* Right Lens */}
              <rect x="212" y="172" width="40" height="28" rx="8" fill="rgba(255,255,255,0.12)" stroke="#1e293b" strokeWidth="3" />
              {/* Bridge */}
              <path d="M 188 184 Q 200 181 212 184" stroke="#1e293b" strokeWidth="3.2" fill="none" />
              {/* Temples */}
              <path d="M 148 180 L 132 184" stroke="#1e293b" strokeWidth="2.5" />
              <path d="M 252 180 L 268 184" stroke="#1e293b" strokeWidth="2.5" />
              {/* Lens Glint */}
              <line x1="154" y1="176" x2="164" y2="194" stroke="#ffffff" strokeWidth="1.5" opacity="0.6" />
              <line x1="218" y1="176" x2="228" y2="194" stroke="#ffffff" strokeWidth="1.5" opacity="0.6" />
            </g>
          )}

          {/* Headset for Ananya */}
          {persona.avatarTheme.accessories === 'headset' && (
            <g id="accessory-headset">
              {/* Headband */}
              <path d="M 130 190 C 120 100, 280 100, 270 190" fill="none" stroke="#ec4899" strokeWidth="4.5" />
              {/* Ear Cups */}
              <rect x="120" y="185" width="12" height="34" rx="6" fill="#be185d" />
              <rect x="268" y="185" width="12" height="34" rx="6" fill="#be185d" />
              {/* Mic Boom */}
              <path d="M 126 210 Q 140 255 178 265" fill="none" stroke="#be185d" strokeWidth="3" strokeLinecap="round" />
              <circle cx="180" cy="265" r="4" fill="#f43f5e">
                <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
              </circle>
            </g>
          )}

          {/* Cyber Visor for Nova */}
          {persona.avatarTheme.accessories === 'cyber-visor' && (
            <g id="accessory-cybervisor">
              <path
                d="M 140 172 L 260 172 L 252 198 L 148 198 Z"
                fill="rgba(139, 92, 246, 0.45)"
                stroke="#a855f7"
                strokeWidth="2.5"
              />
              <line x1="145" y1="185" x2="255" y2="185" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 2">
                <animate attributeName="stroke-dashoffset" values="0;20" dur="1s" repeatCount="indefinite" />
              </line>
              <circle cx="155" cy="180" r="2" fill="#22d3ee" />
              <circle cx="245" cy="180" r="2" fill="#22d3ee" />
            </g>
          )}

          {/* Front Hair Strands / Style */}
          <g id="front-hair">
            <path
              d="M 132 150 C 145 90, 185 70, 200 70 C 240 70, 268 95, 268 150 C 255 115, 230 100, 200 102 C 170 100, 145 120, 132 150 Z"
              fill={`url(#hairGrad-${persona.id})`}
            />
            {persona.gender === 'female' && (
              <path
                d="M 134 140 C 130 180, 122 230, 126 270 C 132 230, 142 180, 140 140 Z"
                fill={`url(#hairGrad-${persona.id})`}
              />
            )}
          </g>
        </g>

        {/* Audio Reactivity Hologram Ring */}
        {isSpeaking && (
          <g id="audio-reactivity-ring">
            <circle
              cx="200"
              cy="210"
              r={140 + audioActivityLevel * 20}
              fill="none"
              stroke={persona.avatarTheme.accentColor}
              strokeWidth="2"
              opacity={0.3 + audioActivityLevel * 0.4}
              strokeDasharray="6 8"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 200 210"
                to="360 200 210"
                dur="12s"
                repeatCount="indefinite"
              />
            </circle>
          </g>
        )}
      </svg>
    </div>
  );
};
