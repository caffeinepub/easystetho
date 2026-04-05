import { useCallback, useEffect, useRef } from "react";

interface SpectrumCanvasProps {
  analyser: AnalyserNode | null;
  isActive: boolean;
  darkMode: boolean;
}

const ACCENT_GREEN = "#22E37A";
const TEAL_GREEN = "#0FAE63";
const MAX_FREQ_HZ = 500;
// Height reserved at bottom for X-axis labels
const AXIS_HEIGHT = 20;

export function SpectrumCanvas({
  analyser,
  isActive,
  darkMode,
}: SpectrumCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const darkModeRef = useRef(darkMode);

  useEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  const drawGrid = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, plotH: number) => {
      const gridColor = darkModeRef.current
        ? "#182223"
        : "rgba(160,200,200,0.4)";
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      const rows = 5;
      for (let j = 0; j <= rows; j++) {
        const y = (plotH / rows) * j;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
    [],
  );

  const drawXAxis = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, plotH: number) => {
      const tickFreqs = [0, 100, 200, 300, 400, 500];
      const labelY = plotH + 14;
      ctx.font = "9px monospace";
      ctx.textAlign = "center";
      const tickColor = darkModeRef.current
        ? "rgba(167,176,178,0.5)"
        : "rgba(74,96,96,0.5)";
      ctx.fillStyle = tickColor;
      ctx.strokeStyle = tickColor;
      ctx.lineWidth = 1;

      for (const freq of tickFreqs) {
        const x = (freq / MAX_FREQ_HZ) * w;
        // tick line
        ctx.beginPath();
        ctx.moveTo(x, plotH);
        ctx.lineTo(x, plotH + 4);
        ctx.stroke();
        // label
        const label = freq === 0 ? "0" : freq === 500 ? "500Hz" : `${freq}`;
        ctx.fillText(label, x, labelY);
      }
    },
    [],
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const plotH = h - AXIS_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = darkModeRef.current ? "#0B0F0E" : "#E0ECEC";
    ctx.fillRect(0, 0, w, h);

    // Axis strip background
    ctx.fillStyle = darkModeRef.current ? "#0B0F0E" : "#D8E8E8";
    ctx.fillRect(0, plotH, w, AXIS_HEIGHT);

    drawGrid(ctx, w, plotH);

    if (analyser && isActive) {
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyser.getByteFrequencyData(dataArray);

      const sampleRate = analyser.context.sampleRate;
      const hzPerBin = sampleRate / 2 / bufferLength;
      const maxBin = Math.ceil(MAX_FREQ_HZ / hzPerBin);
      const displayBins = Math.min(maxBin, bufferLength);

      const grad = ctx.createLinearGradient(0, plotH, 0, 0);
      grad.addColorStop(0, TEAL_GREEN);
      grad.addColorStop(0.5, ACCENT_GREEN);
      grad.addColorStop(1, "#88FFBB");

      const barWidth = Math.max(2, Math.floor(w / displayBins) - 1);

      for (let i = 0; i < displayBins; i++) {
        const freq = i * hzPerBin;
        const x = (freq / MAX_FREQ_HZ) * w;
        const barHeight = (dataArray[i] / 255) * (plotH - 4);

        ctx.fillStyle = grad;
        ctx.shadowColor = ACCENT_GREEN;
        ctx.shadowBlur = dataArray[i] > 80 ? 6 : 2;
        ctx.fillRect(x, plotH - barHeight, barWidth, barHeight);
      }
      ctx.shadowBlur = 0;
    } else {
      // Standby idle bars — aligned to the 0–500 Hz x-axis
      const STANDBY_BINS = 64;
      for (let i = 0; i < STANDBY_BINS; i++) {
        const barH = Math.random() * 3 + 1;
        const x = (i / STANDBY_BINS) * w;
        const bw = Math.max(2, Math.floor(w / STANDBY_BINS) - 1);
        ctx.fillStyle = "rgba(34, 227, 122, 0.12)";
        ctx.fillRect(x, plotH - barH, bw, barH);
      }
    }

    drawXAxis(ctx, w, plotH);

    animFrameRef.current = requestAnimationFrame(draw);
  }, [analyser, isActive, drawGrid, drawXAxis]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(draw);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [draw]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      data-ocid="spectrum.canvas_target"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
