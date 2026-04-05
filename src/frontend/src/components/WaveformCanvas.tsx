import { useCallback, useEffect, useRef } from "react";

interface WaveformCanvasProps {
  analyser: AnalyserNode | null;
  isActive: boolean;
  darkMode: boolean;
}

const TRACE_COUNT = 8;
const ACCENT_GREEN = "#22E37A";

export function WaveformCanvas({
  analyser,
  isActive,
  darkMode,
}: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const traceHistoryRef = useRef<Float32Array[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const darkModeRef = useRef(darkMode);

  useEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  const drawGrid = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const gridColor = darkModeRef.current
        ? "#182223"
        : "rgba(160,200,200,0.4)";
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;

      const cols = 10;
      const rows = 6;
      for (let i = 0; i <= cols; i++) {
        const x = (w / cols) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        const y = (h / rows) * j;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
    [],
  );

  const drawTrace = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      data: Float32Array,
      w: number,
      h: number,
      opacity: number,
    ) => {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(34, 227, 122, ${opacity})`;
      ctx.lineWidth = opacity > 0.5 ? 2 : 1.5;

      if (opacity > 0.8) {
        ctx.shadowColor = ACCENT_GREEN;
        ctx.shadowBlur = 8;
      } else {
        ctx.shadowBlur = 0;
      }

      const sliceWidth = w / data.length;
      let x = 0;
      for (let i = 0; i < data.length; i++) {
        const v = data[i];
        const y = (v + 1) * 0.5 * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    },
    [],
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = darkModeRef.current ? "#0B0F0E" : "#E0ECEC";
    ctx.fillRect(0, 0, w, h);

    drawGrid(ctx, w, h);

    if (analyser && isActive) {
      const bufferLength = analyser.fftSize;
      const dataArray = new Float32Array(bufferLength);
      analyser.getFloatTimeDomainData(dataArray);

      const samples = 512;
      const downsampled = new Float32Array(samples);
      const step = Math.floor(bufferLength / samples);
      for (let i = 0; i < samples; i++) {
        downsampled[i] = dataArray[i * step];
      }

      traceHistoryRef.current.push(downsampled);
      if (traceHistoryRef.current.length > TRACE_COUNT) {
        traceHistoryRef.current.shift();
      }

      const traces = traceHistoryRef.current;
      for (let i = 0; i < traces.length; i++) {
        const opacity = (i + 1) / traces.length;
        drawTrace(ctx, traces[i], w, h, opacity * 0.9 + 0.05);
      }
    } else {
      const flat = new Float32Array(512).fill(0);
      drawTrace(ctx, flat, w, h, 0.3);
    }

    animFrameRef.current = requestAnimationFrame(draw);
  }, [analyser, isActive, drawGrid, drawTrace]);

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

  useEffect(() => {
    if (!isActive) {
      traceHistoryRef.current = [];
    }
  }, [isActive]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      data-ocid="waveform.canvas_target"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
