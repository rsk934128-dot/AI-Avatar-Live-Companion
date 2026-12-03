import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  /**
   * Value from 0 to 1 representing current audio intensity/mouth opening
   */
  activityLevel: number;
  /**
   * Whether the avatar is currently speaking
   */
  isSpeaking: boolean;
  /**
   * Bar color (Tailwind-like or CSS color)
   */
  color?: string;
  /**
   * Number of bars to render
   */
  barCount?: number;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  activityLevel,
  isSpeaking,
  color = '#60a5fa', // Default blue-400
  barCount = 16
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const barHeights = useRef<number[]>(new Array(barCount).fill(2));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);
      const spacing = 4;
      const barWidth = (width - (barCount - 1) * spacing) / barCount;

      // Create a linear gradient for the bars
      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, color);
      gradient.addColorStop(0.5, color + 'cc'); // semi-transparent
      gradient.addColorStop(1, '#ffffff');

      for (let i = 0; i < barCount; i++) {
        let targetHeight = 2;
        if (isSpeaking) {
          // Central bars react more to activity
          const centerDist = Math.abs(i - barCount / 2) / (barCount / 2);
          const weight = 1 - centerDist * 0.7;
          // Add rhythmic base wave + activity spikes
          const baseWave = Math.sin(Date.now() * 0.01 + i * 0.3) * 4;
          targetHeight = 4 + baseWave + (activityLevel * (height - 8) * weight * (0.8 + Math.random() * 0.6));
        } else {
          // Subtle "breathing" idle animation
          targetHeight = 3 + Math.sin(Date.now() * 0.003 + i * 0.4) * 3;
        }

        // Clip targetHeight
        targetHeight = Math.max(3, Math.min(height, targetHeight));

        // Smoothly interpolate current height towards target
        barHeights.current[i] += (targetHeight - barHeights.current[i]) * 0.25;
        
        const h = barHeights.current[i];
        const x = i * (barWidth + spacing);
        const y = (height - h) / 2;

        ctx.fillStyle = gradient;
        
        // Draw pill shape
        const radius = barWidth / 2;
        ctx.beginPath();
        ctx.moveTo(x, y + radius);
        ctx.lineTo(x, y + h - radius);
        ctx.quadraticCurveTo(x, y + h, x + radius, y + h);
        ctx.lineTo(x + barWidth - radius, y + h);
        ctx.quadraticCurveTo(x + barWidth, y + h, x + barWidth, y + h - radius);
        ctx.lineTo(x + barWidth, y + radius);
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth - radius, y);
        ctx.lineTo(x + radius, y);
        ctx.quadraticCurveTo(x, y, x, y + radius);
        ctx.closePath();
        ctx.fill();

        // Selective glow for active speaking bars
        if (isSpeaking && h > height * 0.4) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = color;
        } else {
          ctx.shadowBlur = 0;
        }
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [activityLevel, isSpeaking, color, barCount]);

  return (
    <canvas 
      ref={canvasRef}
      width={120}
      height={40}
      className="w-full h-full"
    />
  );
};
