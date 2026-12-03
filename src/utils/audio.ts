/**
 * Real-time audio synthesizer, sound effects, STT and TTS engine for AI Avatar.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Synthetic Sound FX for authentic Video Call experience
export const SoundFX = {
  playRing: () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(480, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // Audio context might be restricted before user gesture
    }
  },

  playConnect: () => {
    try {
      const ctx = getAudioContext();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        
        const startTime = ctx.currentTime + i * 0.08;
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.12, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.35);
      });
    } catch {
      // ignore
    }
  },

  playDisconnect: () => {
    try {
      const ctx = getAudioContext();
      const notes = [783.99, 523.25, 392.0];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        
        const startTime = ctx.currentTime + i * 0.1;
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.1, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.3);
      });
    } catch {
      // ignore
    }
  },

  playShutter: () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {
      // ignore
    }
  },

  playHUDPing: () => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {
      // ignore
    }
  }
};

// Text-To-Speech with Real-time Lip-sync Viseme Callback & Gender Voice Resolution
export class AvatarVoiceSynthesizer {
  private static synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private static activeUtterance: SpeechSynthesisUtterance | null = null;
  private static mouthAnimFrame: number | null = null;
  private static cachedVoices: SpeechSynthesisVoice[] = [];

  public static init() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
    }
  }

  public static getAvailableVoices(): SpeechSynthesisVoice[] {
    if (this.cachedVoices.length > 0) return this.cachedVoices;
    if (this.synth) {
      this.cachedVoices = this.synth.getVoices();
    }
    return this.cachedVoices;
  }

  public static stop() {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch {
        // ignore
      }
    }
    if (this.mouthAnimFrame) {
      cancelAnimationFrame(this.mouthAnimFrame);
      this.mouthAnimFrame = null;
    }
    this.activeUtterance = null;
  }

  public static getBestVoiceFor(
    gender: 'female' | 'male',
    isBengali: boolean,
    langCode: string = 'en-US'
  ): { voice: SpeechSynthesisVoice | null; defaultPitch: number; defaultRate: number } {
    const voices = this.getAvailableVoices();
    const isMale = gender === 'male';

    if (isBengali) {
      // Find Bengali voices
      const bnVoices = voices.filter(v => 
        v.lang.toLowerCase().includes('bn') || 
        v.lang.toLowerCase().includes('ben') || 
        /bangla|bengali/i.test(v.name)
      );

      if (bnVoices.length > 0) {
        if (isMale) {
          const maleBn = bnVoices.find(v => 
            /male|pradeep|bashkar|shubh|amit|rahul|arjun|kallol|standard-b|neural2-b/i.test(v.name) &&
            !/female|nabanita|tanishaa|aditi|priya/i.test(v.name)
          ) || bnVoices.find(v => /male/i.test(v.name));

          return {
            voice: maleBn || bnVoices[0],
            defaultPitch: 0.82, // Masculine baritone pitch
            defaultRate: 1.0
          };
        } else {
          const femaleBn = bnVoices.find(v => 
            /female|nabanita|tanishaa|aditi|priya|mithu|swetha|standard-a|neural2-a/i.test(v.name) &&
            !/male|pradeep|bashkar/i.test(v.name)
          ) || bnVoices.find(v => /female/i.test(v.name));

          return {
            voice: femaleBn || bnVoices[0],
            defaultPitch: 1.20, // Feminine melody pitch
            defaultRate: 0.98
          };
        }
      }

      // If no native Bengali voice installed, return pitch adjustments
      return {
        voice: null,
        defaultPitch: isMale ? 0.82 : 1.20,
        defaultRate: isMale ? 1.0 : 0.98
      };
    }

    // English / Other language voices
    const enVoices = voices.filter(v => v.lang.toLowerCase().startsWith('en'));

    if (isMale) {
      const maleVoice = (enVoices.length > 0 ? enVoices : voices).find(v => 
        /male|david|george|alex|daniel|oliver|guy|ryan|mark|james|richard|tom|junior|fred|aaron|google us english male|en-US-GuyNeural/i.test(v.name) &&
        !/female|samantha|zira|victoria|jenny|aria|sonia|karen|susan/i.test(v.name)
      ) || (enVoices.length > 0 ? enVoices[0] : voices[0]);

      return {
        voice: maleVoice || null,
        defaultPitch: 0.84,
        defaultRate: 1.02
      };
    } else {
      const femaleVoice = (enVoices.length > 0 ? enVoices : voices).find(v => 
        /female|samantha|zira|victoria|jenny|aria|sonia|karen|susan|moira|fiona|veena|catherine|google us english female|google us english|en-US-JennyNeural/i.test(v.name) &&
        !/male|david|george|alex|daniel|oliver|guy/i.test(v.name)
      ) || (enVoices.length > 0 ? enVoices[0] : voices[0]);

      return {
        voice: femaleVoice || null,
        defaultPitch: 1.22,
        defaultRate: 0.98
      };
    }
  }

  public static speak(
    text: string,
    options: {
      pitch?: number;
      rate?: number;
      lang?: string;
      gender?: 'female' | 'male';
      onBoundary?: (charIndex: number) => void;
      onViseme?: (mouthOpenRatio: number, visemeShape: 'rest' | 'A' | 'O' | 'E' | 'M') => void;
      onStart?: () => void;
      onEnd?: () => void;
    }
  ) {
    if (!this.synth) {
      options.onEnd?.();
      return;
    }

    this.stop();

    // Clean text of markdown formatting for cleaner speech
    const cleanText = text
      .replace(/[*_#`~[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) {
      options.onEnd?.();
      return;
    }

    const isBengali = /[\u0980-\u09FF]/.test(cleanText) || options.lang?.startsWith('bn') || false;
    const gender = options.gender || 'female';
    const voiceInfo = this.getBestVoiceFor(gender, isBengali, options.lang || 'en-US');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Male voices receive lower resonant pitch; Female voices receive higher melodious pitch
    utterance.pitch = options.pitch ?? voiceInfo.defaultPitch;
    utterance.rate = options.rate ?? voiceInfo.defaultRate;
    utterance.lang = isBengali ? 'bn-BD' : (options.lang || 'en-US');

    if (voiceInfo.voice) {
      utterance.voice = voiceInfo.voice;
    }

    // Lip sync simulation loop using periodic sinusoidal syllable pacing
    let isSpeaking = false;
    let syllableTimer = 0;

    const animateMouth = () => {
      if (!isSpeaking) return;
      syllableTimer += (gender === 'male' ? 0.16 : 0.20);
      
      // create natural varying mouth openness
      const baseWave = Math.sin(syllableTimer * 3.2);
      const modWave = Math.sin(syllableTimer * 1.7);
      const openRatio = Math.max(0.1, Math.min(1.0, (baseWave + modWave + 1.2) * 0.45));
      
      const shapes: ('A' | 'O' | 'E' | 'M' | 'rest')[] = ['A', 'O', 'E', 'A', 'M'];
      const shapeIdx = Math.floor(Math.abs(Math.sin(syllableTimer * 2.1)) * shapes.length) % shapes.length;
      const currentShape = shapes[shapeIdx];

      options.onViseme?.(openRatio, currentShape);
      this.mouthAnimFrame = requestAnimationFrame(animateMouth);
    };

    utterance.onstart = () => {
      isSpeaking = true;
      options.onStart?.();
      animateMouth();
    };

    utterance.onboundary = (event) => {
      options.onBoundary?.(event.charIndex);
    };

    utterance.onend = () => {
      isSpeaking = false;
      if (this.mouthAnimFrame) {
        cancelAnimationFrame(this.mouthAnimFrame);
        this.mouthAnimFrame = null;
      }
      options.onViseme?.(0, 'rest');
      options.onEnd?.();
    };

    utterance.onerror = () => {
      isSpeaking = false;
      if (this.mouthAnimFrame) {
        cancelAnimationFrame(this.mouthAnimFrame);
        this.mouthAnimFrame = null;
      }
      options.onViseme?.(0, 'rest');
      options.onEnd?.();
    };

    this.activeUtterance = utterance;
    try {
      this.synth.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis speak error:', err);
      options.onEnd?.();
    }
  }

  // Quick Voice Preview for Male and Female voice testing
  public static previewVoice(
    gender: 'female' | 'male',
    lang: 'bn' | 'en' = 'bn'
  ) {
    const previewPhrase = lang === 'bn'
      ? (gender === 'male' 
          ? 'নমস্কার! আমি ছেলে কণ্ঠে কথা বলছি। আমি আপনাকে সাহায্য করতে প্রস্তুত।' 
          : 'নমস্কার! আমি মেয়ে কণ্ঠে কথা বলছি। কেমন আছেন আপনি?')
      : (gender === 'male'
          ? 'Hello! This is the masculine voice avatar speaking. How can I help you today?'
          : 'Hello! This is the feminine voice avatar speaking. Wonderful to meet you!');

    this.speak(previewPhrase, {
      gender,
      lang: lang === 'bn' ? 'bn-BD' : 'en-US'
    });
  }
}

// Browser Speech Recognition (STT) for English & Bengali
export function createSpeechRecognizer(
  onResult: (transcript: string, isFinal: boolean) => void,
  onError: (err: any) => void,
  lang: string = 'en-US'
) {
  const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognitionClass) {
    return null;
  }

  const recognition = new SpeechRecognitionClass();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = lang;

  recognition.onresult = (event: any) => {
    let interim = '';
    let final = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        final += event.results[i][0].transcript;
      } else {
        interim += event.results[i][0].transcript;
      }
    }

    if (final) {
      onResult(final.trim(), true);
    } else if (interim) {
      onResult(interim.trim(), false);
    }
  };

  recognition.onerror = (event: any) => {
    // Ignore harmless 'no-speech' warnings
    if (event.error !== 'no-speech') {
      onError(event);
    }
  };

  return recognition;
}
