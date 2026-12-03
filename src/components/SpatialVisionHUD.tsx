import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Sparkles, RefreshCw, Upload, Crosshair, CheckCircle2, AlertCircle, Eye } from 'lucide-react';
import { SoundFX } from '../utils/audio';

interface SpatialVisionHUDProps {
  onCaptureFrame: (base64Image: string) => void;
  isScanning: boolean;
  scanResult?: {
    summary?: string;
    spatialAdvice?: string;
    objectsDetected?: string[];
    extractedText?: string;
  } | null;
  personaName: string;
  language: 'en' | 'bn';
}

export const SpatialVisionHUD: React.FC<SpatialVisionHUDProps> = ({
  onCaptureFrame,
  isScanning,
  scanResult,
  personaName,
  language
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [streamActive, setStreamActive] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [flashEffect, setFlashEffect] = useState(false);

  // Initialize Webcam
  const startWebcam = async () => {
    try {
      setPermissionError(null);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setStreamActive(true);
      }
    } catch (err: any) {
      console.warn('Webcam permission not granted or unavailable:', err);
      setPermissionError(
        language === 'bn'
          ? 'ক্যামেরা চালু করা সম্ভব হয়নি। আপনি চাইলে নিচের বোতাম দিয়ে ছবি আপলোড করেও এআই ভিশন টেস্ট করতে পারেন।'
          : 'Webcam feed not accessible. You can upload an image/document below to test AI vision.'
      );
      setStreamActive(false);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  };

  useEffect(() => {
    startWebcam();
    return () => {
      stopWebcam();
    };
  }, [facingMode]);

  // Capture frame from video or fallback canvas
  const handleSnapAndScan = () => {
    SoundFX.playShutter();
    setFlashEffect(true);
    setTimeout(() => setFlashEffect(false), 200);

    if (videoRef.current && streamActive) {
      const video = videoRef.current;
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.85);
        onCaptureFrame(base64);
      }
    } else {
      // Trigger file upload if no camera
      fileInputRef.current?.click();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string;
      if (base64) {
        SoundFX.playShutter();
        onCaptureFrame(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      id="spatial-vision-hud"
      className="relative w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl flex flex-col"
    >
      {/* Hidden File input for photo upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Flash effect overlay */}
      {flashEffect && (
        <div className="absolute inset-0 bg-white z-50 animate-out fade-out duration-200 pointer-events-none" />
      )}

      {/* Top Header of User Feed */}
      <div className="p-3 bg-slate-950/80 backdrop-blur-sm border-b border-slate-800 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${streamActive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span className="text-xs font-semibold text-white tracking-wide uppercase">
            {language === 'bn' ? 'স্পেশিয়াল ভিশন ক্যামেরা' : 'Spatial Vision Feed'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {streamActive && (
            <button
              id="switch-camera-btn"
              onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs transition-colors"
              title="Switch Camera (Front/Back)"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            id="toggle-camera-btn"
            onClick={streamActive ? stopWebcam : startWebcam}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              streamActive ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30' : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
            }`}
            title={streamActive ? 'Turn Off Camera' : 'Turn On Camera'}
          >
            {streamActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Video Viewport with Spatial HUD Reticles */}
      <div className="relative w-full aspect-video bg-slate-950 flex items-center justify-center overflow-hidden">
        {streamActive ? (
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400">
            <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center mb-3 border border-slate-700">
              <Camera className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-xs text-slate-300 font-medium mb-1">
              {permissionError || (language === 'bn' ? 'ক্যামেরা বন্ধ রয়েছে' : 'Camera is currently paused')}
            </p>
            <p className="text-[11px] text-slate-500 max-w-xs mb-3">
              {language === 'bn' ? 'লাইভ ক্যামেরা চালু করুন বা ছবি আপলোড করুন' : 'Enable live camera or upload photo to analyze'}
            </p>
            <div className="flex items-center gap-2">
              <button
                id="enable-camera-btn"
                onClick={startWebcam}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'ক্যামেরা চালু করুন' : 'Enable Camera'}</span>
              </button>
              <button
                id="upload-sample-btn"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'ছবি আপলোড' : 'Upload Image'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Spatial HUD Overlay Targeting Box */}
        {streamActive && (
          <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
            {/* Top Reticle Marks */}
            <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400/80">
              <span className="bg-slate-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                FOV: 84° • 1080p
              </span>
              <span className="bg-slate-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                AI Tracking: Active
              </span>
            </div>

            {/* Central Optical Target Box */}
            <div className="self-center w-48 h-36 border border-cyan-400/40 rounded-lg relative flex items-center justify-center">
              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-cyan-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-cyan-400" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-cyan-400" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-cyan-400" />
              <Crosshair className="w-6 h-6 text-cyan-400/30 animate-pulse" />
              
              {/* Distance Estimate */}
              <span className="absolute -bottom-5 text-[10px] font-mono text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                Spatial Dist: ~65cm (Optimal)
              </span>
            </div>

            {/* Scan Sweep Laser line when scanning */}
            {isScanning && (
              <div className="absolute inset-x-0 h-0.5 bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-bounce" />
            )}

            <div className="text-right text-[10px] font-mono text-cyan-400/70">
              Target Lock: Confirmed
            </div>
          </div>
        )}
      </div>

      {/* Action Bar: Snapshot & Multimodal Scan Trigger */}
      <div className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2">
        <button
          id="scan-with-ai-btn"
          onClick={handleSnapAndScan}
          disabled={isScanning}
          className={`flex-1 py-2 px-3 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all shadow-lg ${
            isScanning
              ? 'bg-purple-600/50 text-purple-200 cursor-wait'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/20'
          }`}
        >
          {isScanning ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{language === 'bn' ? `${personaName} বিশ্লেষণ করছে...` : `${personaName} is Analyzing...`}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>{language === 'bn' ? 'এআই দিয়ে ক্যামেরা স্ক্যান করুন' : 'Inspect Live Frame with AI'}</span>
            </>
          )}
        </button>

        <button
          id="upload-alt-btn"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title={language === 'bn' ? 'বই/ডকুমেন্টের ছবি আপলোড করুন' : 'Upload Document or Photo'}
        >
          <Upload className="w-4 h-4" />
        </button>
      </div>

      {/* Vision Results Feedback Panel (if scan results exist) */}
      {scanResult && (
        <div className="p-3 bg-slate-900/95 border-t border-slate-800 text-xs space-y-2">
          {scanResult.summary && (
            <div className="flex items-start gap-2 text-slate-200">
              <Eye className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{scanResult.summary}</p>
            </div>
          )}

          {scanResult.spatialAdvice && (
            <div className="flex items-start gap-2 text-amber-300 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">{language === 'bn' ? 'ক্যামেরা নির্দেশনা: ' : 'Spatial Guidance: '}</span>
                <span>{scanResult.spatialAdvice}</span>
              </div>
            </div>
          )}

          {scanResult.extractedText && (
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800 text-slate-300 font-mono text-[11px]">
              <div className="text-[10px] text-slate-500 uppercase font-sans mb-1 font-semibold">
                {language === 'bn' ? 'স্ক্যানকৃত টেক্সট / ফর্মুলা' : 'Extracted Text & Formulas'}
              </div>
              <p className="whitespace-pre-wrap">{scanResult.extractedText}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
