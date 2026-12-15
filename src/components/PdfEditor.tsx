'use client';

import { useState, useRef, useEffect, ChangeEvent, PointerEvent as ReactPointerEvent } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { useTranslation } from '@/locales/i18n';

type EditorTool = 'select' | 'add_text' | 'whiteout' | 'image' | 'signature';

type DetectedTextSpan = {
  id: string;
  page: number;
  text: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  fontSizePdf: number;
};

type PdfOverlay = {
  id: string;
  page: number;
  kind: 'text' | 'whiteout' | 'image' | 'signature';
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  text?: string;
  fontSize?: number;
  color?: string;
  bold?: boolean;
  coverBg?: boolean;
  dataUrl?: string;
  mimeType?: string;
};

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return rgb(Number.isFinite(r) ? r : 0, Number.isFinite(g) ? g : 0, Number.isFinite(b) ? b : 0);
}

function isWinAnsiSafe(text: string): boolean {
  // Standard PDF Helvetica supports basic ASCII & Latin-1 (0x20-0xFF)
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code > 255 && code !== 10 && code !== 13) return false;
  }
  return true;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const parts = dataUrl.split(',');
  const base64 = parts[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function renderUnicodeTextToPngDataUrl(
  text: string,
  fontSizePt: number,
  color: string,
  bold: boolean
): { dataUrl: string; widthPt: number; heightPt: number } {
  const scale = 3;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return { dataUrl: '', widthPt: 100, heightPt: fontSizePt * 1.4 };

  const fontSpec = `${bold ? 'bold ' : ''}${fontSizePt * scale}px Inter, "Noto Sans Bengali", Arial, sans-serif`;
  ctx.font = fontSpec;
  const lines = text.split('\n');
  const maxWidth = Math.max(...lines.map((l) => ctx.measureText(l || ' ').width), 20);
  const lineHeight = fontSizePt * 1.3 * scale;

  canvas.width = Math.ceil(maxWidth + 16);
  canvas.height = Math.ceil(lines.length * lineHeight + 8);

  ctx.font = fontSpec;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 4, 4 + idx * lineHeight);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthPt: canvas.width / scale,
    heightPt: canvas.height / scale
  };
}

export default function PdfEditor() {
  const { lang } = useTranslation();

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1.25);
  const [pageSizePx, setPageSizePx] = useState<{ w: number; h: number }>({ w: 612, h: 792 });

  const [activeTool, setActiveTool] = useState<EditorTool>('select');
  const [detectedSpans, setDetectedSpans] = useState<DetectedTextSpan[]>([]);
  const [overlays, setOverlays] = useState<PdfOverlay[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [textColor, setTextColor] = useState('#0f172a');
  const [fontSize, setFontSize] = useState(14);
  const [isBold, setIsBold] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Signature Pad Modal state
  const [isSigModalOpen, setIsSigModalOpen] = useState(false);
  const [sigMode, setSigMode] = useState<'draw' | 'type' | 'upload'>('draw');
  const [sigColor, setSigColor] = useState('#0f172a');
  const [typedSig, setTypedSig] = useState('');
  const [isDrawingSig, setIsDrawingSig] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const sigUploadRef = useRef<HTMLInputElement | null>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocProxyRef = useRef<any>(null);

  const dragStateRef = useRef<{
    id: string;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const selectedOverlay = overlays.find((o) => o.id === selectedId) || null;
  const pageSpans = detectedSpans.filter((s) => s.page === currentPage);
  const pageOverlays = overlays.filter((o) => o.page === currentPage);

  // Render active page + extract clickable text spans
  const renderPage = async (pdfProxy: any, pageNumber: number, scale: number) => {
    if (!pdfProxy || !canvasRef.current) return;
    const page = await pdfProxy.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    setPageSizePx({ w: viewport.width, h: viewport.height });

    await page.render({ canvasContext: ctx, viewport }).promise;

    // Extract text items once per page
    const alreadyExtracted = detectedSpans.some((s) => s.page === pageNumber);
    if (!alreadyExtracted) {
      const pdfjs: any = await import('pdfjs-dist');
      const textContent = await page.getTextContent();
      const spans: DetectedTextSpan[] = [];
      textContent.items.forEach((item: any, idx: number) => {
        const str = typeof item.str === 'string' ? item.str : '';
        if (!str.trim()) return;
        const tx = pdfjs.Util.transform(viewport.transform, item.transform);
        const fontPx = Math.hypot(tx[2], tx[3]) || item.height * scale || 12;
        const widthPx = Math.max(item.width * scale, fontPx * 0.6);
        const heightPx = Math.max(fontPx * 1.2, 12);
        const leftPx = tx[4];
        const topPx = tx[5] - fontPx * 0.88;

        spans.push({
          id: `span-${pageNumber}-${idx}`,
          page: pageNumber,
          text: str,
          xPct: Math.max(0, Math.min(0.98, leftPx / viewport.width)),
          yPct: Math.max(0, Math.min(0.98, topPx / viewport.height)),
          wPct: Math.max(0.02, Math.min(0.98, widthPx / viewport.width)),
          hPct: Math.max(0.015, Math.min(0.5, heightPx / viewport.height)),
          fontSizePdf: Math.max(8, Math.round(fontPx / scale))
        });
      });
      setDetectedSpans((prev) => [...prev.filter((s) => s.page !== pageNumber), ...spans]);
    }
  };

  useEffect(() => {
    if (pdfDocProxyRef.current) {
      renderPage(pdfDocProxyRef.current, currentPage, zoom);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, zoom]);

  // Global pointer drag & resize handlers
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dxPct = (e.clientX - drag.startX) / rect.width;
      const dyPct = (e.clientY - drag.startY) / rect.height;

      setOverlays((prev) =>
        prev.map((item) => {
          if (item.id !== drag.id) return item;
          if (drag.mode === 'move') {
            return {
              ...item,
              xPct: Math.max(0, Math.min(1 - item.wPct, drag.origX + dxPct)),
              yPct: Math.max(0, Math.min(1 - item.hPct, drag.origY + dyPct))
            };
          }
          return {
            ...item,
            wPct: Math.max(0.03, Math.min(1 - item.xPct, drag.origW + dxPct)),
            hPct: Math.max(0.02, Math.min(1 - item.yPct, drag.origH + dyPct))
          };
        })
      );
    };

    const onPointerUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleUploadPdf = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setStatusMsg('');
    setIsLoading(true);
    try {
      const bytes = await file.arrayBuffer();
      const pdfjs: any = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

      const loadingTask = pdfjs.getDocument({ data: bytes.slice(0) });
      const pdfProxy = await loadingTask.promise;

      pdfDocProxyRef.current = pdfProxy;
      setPdfFile(file);
      setPdfBytes(bytes);
      setNumPages(pdfProxy.numPages);
      setCurrentPage(1);
      setDetectedSpans([]);
      setOverlays([]);
      setSelectedId(null);

      await renderPage(pdfProxy, 1, zoom);
      setStatusMsg(
        lang === 'en'
          ? `Loaded "${file.name}" (${pdfProxy.numPages} page${pdfProxy.numPages > 1 ? 's' : ''}). Click any text to edit/delete, or pick a tool above.`
          : `"${file.name}" লোড হয়েছে (${pdfProxy.numPages} পৃষ্ঠা)। যেকোনো লেখায় ক্লিক করে এডিট/ডিলিট করুন অথবা উপরের টুল বেছে নিন।`
      );
    } catch (err: any) {
      setErrorMsg(
        lang === 'en'
          ? `Failed to open PDF: ${err?.message || 'Invalid or encrypted PDF.'}`
          : `পিডিএফ খুলতে ব্যর্থ হয়েছে: ${err?.message || 'ফাইলটি সঠিক নয় বা পাসওয়ার্ড সুরক্ষিত।'}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    if (e.target !== stageRef.current && e.target !== canvasRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(0.85, (e.clientX - rect.left) / rect.width));
    const yPct = Math.max(0, Math.min(0.92, (e.clientY - rect.top) / rect.height));

    if (activeTool === 'add_text') {
      const newItem: PdfOverlay = {
        id: `ov-${Date.now()}`,
        page: currentPage,
        kind: 'text',
        xPct,
        yPct,
        wPct: 0.28,
        hPct: 0.05,
        text: '',
        fontSize,
        color: textColor,
        bold: isBold,
        coverBg: false
      };
      setOverlays((prev) => [...prev, newItem]);
      setSelectedId(newItem.id);
      setActiveTool('select');
    } else if (activeTool === 'whiteout') {
      const newBox: PdfOverlay = {
        id: `ov-${Date.now()}`,
        page: currentPage,
        kind: 'whiteout',
        xPct,
        yPct,
        wPct: 0.22,
        hPct: 0.045
      };
      setOverlays((prev) => [...prev, newBox]);
      setSelectedId(newBox.id);
      setActiveTool('select');
    } else {
      setSelectedId(null);
    }
  };

  const handleSpanClick = (span: DetectedTextSpan, e: React.MouseEvent) => {
    e.stopPropagation();
    const existing = overlays.find((o) => o.id === `edit-${span.id}`);
    if (existing) {
      setSelectedId(existing.id);
      return;
    }

    const editItem: PdfOverlay = {
      id: `edit-${span.id}`,
      page: span.page,
      kind: 'text',
      xPct: span.xPct,
      yPct: span.yPct,
      wPct: Math.max(span.wPct, 0.06),
      hPct: Math.max(span.hPct, 0.025),
      text: span.text,
      fontSize: span.fontSizePdf,
      color: '#0f172a',
      bold: false,
      coverBg: true
    };
    setOverlays((prev) => [...prev, editItem]);
    setSelectedId(editItem.id);
  };

  const handleDeleteSelected = () => {
    if (!selectedOverlay) return;
    if (selectedOverlay.coverBg && selectedOverlay.kind === 'text') {
      // Convert edited PDF text into a whiteout block so the original text stays deleted!
      setOverlays((prev) =>
        prev.map((o) => (o.id === selectedOverlay.id ? { ...o, kind: 'whiteout', text: '' } : o))
      );
      return;
    }
    setOverlays((prev) => prev.filter((o) => o.id !== selectedOverlay.id));
    setSelectedId(null);
  };

  const handleUndo = () => {
    setOverlays((prev) => prev.slice(0, -1));
    setSelectedId(null);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const newImg: PdfOverlay = {
        id: `img-${Date.now()}`,
        page: currentPage,
        kind: 'image',
        xPct: 0.25,
        yPct: 0.25,
        wPct: 0.26,
        hPct: 0.18,
        dataUrl,
        mimeType: file.type
      };
      setOverlays((prev) => [...prev, newImg]);
      setSelectedId(newImg.id);
      setActiveTool('select');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Signature Pad drawing handlers
  const startSigDraw = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = sigColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawingSig(true);
  };

  const moveSigDraw = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingSig || !sigCanvasRef.current) return;
    const canvas = sigCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const endSigDraw = () => setIsDrawingSig(false);

  const clearSigCanvas = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const insertSignatureFromModal = () => {
    let dataUrl = '';
    if (sigMode === 'draw') {
      if (!sigCanvasRef.current) return;
      dataUrl = sigCanvasRef.current.toDataURL('image/png');
    } else if (sigMode === 'type') {
      if (!typedSig.trim()) return;
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 140;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.font = 'italic 54px Georgia, "Times New Roman", cursive, serif';
        ctx.fillStyle = sigColor;
        ctx.textBaseline = 'middle';
        ctx.fillText(typedSig.trim(), 20, 72);
        dataUrl = canvas.toDataURL('image/png');
      }
    }

    if (!dataUrl) return;
    const newSig: PdfOverlay = {
      id: `sig-${Date.now()}`,
      page: currentPage,
      kind: 'signature',
      xPct: 0.58,
      yPct: 0.72,
      wPct: 0.26,
      hPct: 0.1,
      dataUrl,
      mimeType: 'image/png'
    };
    setOverlays((prev) => [...prev, newSig]);
    setSelectedId(newSig.id);
    setIsSigModalOpen(false);
    setActiveTool('select');
  };

  const handleSignatureImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const newSig: PdfOverlay = {
        id: `sig-${Date.now()}`,
        page: currentPage,
        kind: 'signature',
        xPct: 0.58,
        yPct: 0.72,
        wPct: 0.26,
        hPct: 0.1,
        dataUrl: reader.result as string,
        mimeType: file.type
      };
      setOverlays((prev) => [...prev, newSig]);
      setSelectedId(newSig.id);
      setIsSigModalOpen(false);
      setActiveTool('select');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportPdf = async () => {
    if (!pdfBytes || !pdfFile) return;
    setIsExporting(true);
    setErrorMsg('');
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();

      for (const item of overlays) {
        const page = pages[item.page - 1];
        if (!page) continue;
        const { width: pdfW, height: pdfH } = page.getSize();
        const x = item.xPct * pdfW;
        const w = item.wPct * pdfW;
        const h = item.hPct * pdfH;
        const topY = pdfH - item.yPct * pdfH;
        const bottomY = topY - h;

        if (item.kind === 'whiteout' || (item.kind === 'text' && item.coverBg)) {
          page.drawRectangle({
            x,
            y: bottomY,
            width: w,
            height: h,
            color: rgb(1, 1, 1)
          });
        }

        if (item.kind === 'text' && item.text && item.text.trim()) {
          const size = item.fontSize || 14;
          const colorStr = item.color || '#0f172a';
          if (isWinAnsiSafe(item.text)) {
            page.drawText(item.text, {
              x: x + 2,
              y: topY - size * 0.9,
              size,
              font: item.bold ? helveticaBold : helvetica,
              color: hexToRgb(colorStr),
              lineHeight: size * 1.25
            });
          } else {
            const png = renderUnicodeTextToPngDataUrl(item.text, size, colorStr, Boolean(item.bold));
            if (png.dataUrl) {
              const imgBytes = dataUrlToUint8Array(png.dataUrl);
              const embedded = await pdfDoc.embedPng(imgBytes);
              page.drawImage(embedded, {
                x,
                y: topY - png.heightPt,
                width: png.widthPt,
                height: png.heightPt
              });
            }
          }
        }

        if ((item.kind === 'image' || item.kind === 'signature') && item.dataUrl) {
          const imgBytes = dataUrlToUint8Array(item.dataUrl);
          const isJpg = item.mimeType?.includes('jpeg') || item.mimeType?.includes('jpg');
          const embedded = isJpg ? await pdfDoc.embedJpg(imgBytes) : await pdfDoc.embedPng(imgBytes);
          page.drawImage(embedded, {
            x,
            y: bottomY,
            width: w,
            height: h
          });
        }
      }

      const outBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited-${pdfFile.name}`;
      a.click();
      URL.revokeObjectURL(url);

      setStatusMsg(
        lang === 'en'
          ? `Exported "edited-${pdfFile.name}" locally with all text, whiteout, image, and signature edits.`
          : `সব এডিট, ছবি ও স্বাক্ষরসহ "edited-${pdfFile.name}" সফলভাবে ডাউনলোড হয়েছে।`
      );
    } catch (err: any) {
      setErrorMsg(
        lang === 'en'
          ? `Export failed: ${err?.message || 'Unable to export PDF.'}`
          : `এক্সপোর্ট ব্যর্থ হয়েছে: ${err?.message || 'পিডিএফ সেভ করা যায়নি।'}`
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* File Upload Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 border border-slate-800 rounded-lg p-3">
        <div className="flex flex-col space-y-1 flex-1 min-w-[220px]">
          <label className="text-xs font-mono text-cyan-400 font-bold uppercase">
            {lang === 'en' ? '// Upload PDF to Edit (100% Client-Side)' : '// এডিট করার জন্য PDF আপলোড করুন (সম্পূর্ণ অফলাইন)'}
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleUploadPdf}
            className="bg-slate-900 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-300 font-mono file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-mono file:bg-cyan-500/20 file:text-cyan-300 file:cursor-pointer hover:file:bg-cyan-500/30"
          />
        </div>

        {pdfFile && (
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <button
              type="button"
              disabled={overlays.length === 0}
              onClick={handleUndo}
              className="px-2.5 py-1.5 rounded border border-slate-700 bg-slate-900 text-slate-300 hover:text-white disabled:opacity-40"
            >
              {lang === 'en' ? '↩ Undo' : '↩ পূর্বাবস্থা'}
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors shadow-[0_0_12px_rgba(16,185,129,0.3)] disabled:opacity-50"
            >
              {isExporting
                ? (lang === 'en' ? 'Exporting...' : 'তৈরি হচ্ছে...')
                : (lang === 'en' ? 'Download Edited PDF ↓' : 'এডিট করা PDF ডাউনলোড করুন ↓')}
            </button>
          </div>
        )}
      </div>

      {/* Editor Toolbar */}
      {pdfFile && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-slate-800 rounded-lg p-2.5 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTool('select')}
              className={`px-2.5 py-1.5 rounded border transition-colors ${
                activeTool === 'select'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'border-slate-800 bg-slate-950 text-slate-300 hover:text-white'
              }`}
            >
              {lang === 'en' ? '✎ Select / Edit Text' : '✎ সিলেক্ট / টেক্সট এডিট'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('add_text')}
              className={`px-2.5 py-1.5 rounded border transition-colors ${
                activeTool === 'add_text'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'border-slate-800 bg-slate-950 text-slate-300 hover:text-white'
              }`}
            >
              {lang === 'en' ? '+ Add Text' : '+ লেখা যোগ'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('whiteout')}
              className={`px-2.5 py-1.5 rounded border transition-colors ${
                activeTool === 'whiteout'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'border-slate-800 bg-slate-950 text-slate-300 hover:text-white'
              }`}
            >
              {lang === 'en' ? '▭ Delete Area (Whiteout)' : '▭ অংশ মুছুন (হোয়াইটআউট)'}
            </button>
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded border border-slate-800 bg-slate-950 text-slate-300 hover:text-white hover:border-cyan-400/60"
            >
              {lang === 'en' ? '🖼 Add Image' : '🖼 ছবি যোগ'}
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => setIsSigModalOpen(true)}
              className="px-2.5 py-1.5 rounded border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
            >
              {lang === 'en' ? '✍ Add Signature' : '✍ স্বাক্ষর যোগ'}
            </button>
          </div>

          {/* Page & Zoom Controls */}
          <div className="flex items-center gap-2 text-slate-300">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2 py-1 rounded bg-slate-950 border border-slate-800 disabled:opacity-40"
            >
              ◀
            </button>
            <span>
              {currentPage} / {numPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= numPages}
              onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
              className="px-2 py-1 rounded bg-slate-950 border border-slate-800 disabled:opacity-40"
            >
              ▶
            </button>
            <select
              aria-label="PDF Zoom"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs"
            >
              <option value={0.9}>90%</option>
              <option value={1.25}>125%</option>
              <option value={1.5}>150%</option>
            </select>
          </div>
        </div>
      )}

      {/* Selected Item Inspector */}
      {pdfFile && selectedOverlay && (
        <div className="flex flex-wrap items-center gap-3 bg-slate-950/90 border border-cyan-500/40 rounded-lg p-3 font-mono text-xs">
          {selectedOverlay.kind === 'text' && (
            <>
              <span className="text-[11px] text-cyan-300/90 mr-1">
                {lang === 'en' ? '✏️ Type directly on the PDF · Drag ⠿ to move' : '✏️ সরাসরি PDF-এ লিখুন · সরাতে ⠿ টানুন'}
              </span>
              <label className="flex items-center gap-1 text-slate-400">
                <span>Size:</span>
                <input
                  type="number"
                  min={8}
                  max={48}
                  value={selectedOverlay.fontSize || 14}
                  onChange={(e) =>
                    setOverlays((prev) =>
                      prev.map((o) =>
                        o.id === selectedOverlay.id ? { ...o, fontSize: Number(e.target.value) || 14 } : o
                      )
                    )
                  }
                  className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-white"
                />
              </label>
              <input
                type="color"
                aria-label="Text color"
                value={selectedOverlay.color || '#0f172a'}
                onChange={(e) =>
                  setOverlays((prev) =>
                    prev.map((o) => (o.id === selectedOverlay.id ? { ...o, color: e.target.value } : o))
                  )
                }
                className="w-8 h-7 rounded border border-slate-700 bg-transparent cursor-pointer"
              />
              <button
                type="button"
                onClick={() =>
                  setOverlays((prev) =>
                    prev.map((o) => (o.id === selectedOverlay.id ? { ...o, bold: !o.bold } : o))
                  )
                }
                className={`px-2 py-1 rounded border ${
                  selectedOverlay.bold ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10' : 'border-slate-700 text-slate-400'
                }`}
              >
                B
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDeleteSelected}
            className="ml-auto px-3 py-1 rounded bg-red-500/20 border border-red-500/50 text-red-300 hover:bg-red-500/30"
          >
            {selectedOverlay.coverBg && selectedOverlay.kind === 'text'
              ? (lang === 'en' ? '🗑 Delete Original Text' : '🗑 মূল লেখা মুছুন')
              : (lang === 'en' ? '🗑 Remove Item' : '🗑 মুছে ফেলুন')}
          </button>
        </div>
      )}

      {/* Default style bar for Add Text */}
      {pdfFile && activeTool === 'add_text' && !selectedOverlay && (
        <div className="flex flex-wrap items-center gap-3 bg-cyan-950/20 border border-cyan-500/30 rounded-lg p-2.5 font-mono text-xs text-cyan-200">
          <span>{lang === 'en' ? 'Click anywhere on the PDF page below to place text:' : 'নিচের PDF পৃষ্ঠায় যেখানে লেখা বসাতে চান সেখানে ক্লিক করুন:'}</span>
          <input
            type="number"
            min={8}
            max={48}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value) || 14)}
            className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-white"
          />
          <input
            type="color"
            value={textColor}
            onChange={(e) => setTextColor(e.target.value)}
            className="w-8 h-7 rounded border border-slate-700 bg-transparent cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setIsBold((b) => !b)}
            className={`px-2 py-1 rounded border ${isBold ? 'border-cyan-400 text-cyan-300' : 'border-slate-700 text-slate-400'}`}
          >
            B
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="text-xs font-mono text-emerald-300 bg-emerald-950/30 border border-emerald-500/30 rounded px-3 py-2">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="text-xs font-mono text-red-300 bg-red-950/30 border border-red-500/30 rounded px-3 py-2">
          {errorMsg}
        </div>
      )}

      {/* Interactive PDF Canvas Stage */}
      {pdfFile ? (
        <div className="overflow-auto bg-slate-950 border border-slate-800 rounded-xl p-4 flex justify-center min-h-[420px]">
          <div
            ref={stageRef}
            onClick={handleStageClick}
            style={{ width: pageSizePx.w, height: pageSizePx.h }}
            className={`relative shadow-[0_0_25px_rgba(0,0,0,0.65)] bg-white select-none shrink-0 ${
              activeTool === 'add_text' || activeTool === 'whiteout' ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />

            {/* Clickable detected PDF text spans (hover to edit or delete!) */}
            {activeTool === 'select' &&
              pageSpans.map((span) => {
                const alreadyEdited = overlays.some((o) => o.id === `edit-${span.id}`);
                if (alreadyEdited) return null;
                return (
                  <div
                    key={span.id}
                    onClick={(e) => handleSpanClick(span, e)}
                    title={lang === 'en' ? `Click to edit or delete: "${span.text}"` : `এডিট বা ডিলিট করতে ক্লিক করুন: "${span.text}"`}
                    style={{
                      left: `${span.xPct * 100}%`,
                      top: `${span.yPct * 100}%`,
                      width: `${span.wPct * 100}%`,
                      height: `${span.hPct * 100}%`
                    }}
                    className="absolute border border-transparent hover:border-cyan-500/70 hover:bg-cyan-400/15 cursor-text transition-colors"
                  />
                );
              })}

            {/* User overlays (edited text, new text, whiteout, image, signature) */}
            {pageOverlays.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <div
                  key={item.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelectedId(item.id);
                    dragStateRef.current = {
                      id: item.id,
                      mode: 'move',
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: item.xPct,
                      origY: item.yPct,
                      origW: item.wPct,
                      origH: item.hPct
                    };
                  }}
                  style={{
                    left: `${item.xPct * 100}%`,
                    top: `${item.yPct * 100}%`,
                    width: `${item.wPct * 100}%`,
                    height: `${item.hPct * 100}%`,
                    backgroundColor: item.kind === 'whiteout' || item.coverBg ? '#ffffff' : 'transparent'
                  }}
                  className={`absolute cursor-move ${
                    isSelected
                      ? 'ring-2 ring-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.45)]'
                      : 'hover:ring-1 hover:ring-cyan-400/50'
                  }`}
                >
                  {item.kind === 'text' && (
                    <>
                      {isSelected && (
                        <div
                          title={lang === 'en' ? 'Drag to move' : 'সরাতে টানুন'}
                          className="absolute -top-5 left-0 px-1.5 py-0.5 rounded-t bg-cyan-500 text-slate-950 text-[10px] font-mono font-bold leading-none cursor-move select-none"
                        >
                          ⠿
                        </div>
                      )}
                      <textarea
                        autoFocus={isSelected}
                        value={item.text || ''}
                        placeholder={lang === 'en' ? 'Type here...' : 'এখানে লিখুন...'}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setSelectedId(item.id);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          setOverlays((prev) =>
                            prev.map((o) => (o.id === item.id ? { ...o, text: e.target.value } : o))
                          )
                        }
                        style={{
                          color: item.color || '#0f172a',
                          fontSize: `${(item.fontSize || 14) * zoom}px`,
                          fontWeight: item.bold ? 700 : 400,
                          lineHeight: 1.2
                        }}
                        className="w-full h-full bg-transparent resize-none outline-none border-0 p-0 m-0 px-0.5 whitespace-pre-wrap break-words select-text cursor-text overflow-hidden placeholder:text-slate-400/70"
                      />
                    </>
                  )}

                  {(item.kind === 'image' || item.kind === 'signature') && item.dataUrl && (
                    <img
                      src={item.dataUrl}
                      alt={item.kind}
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none"
                    />
                  )}

                  {/* Resize handle */}
                  {isSelected && (
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        dragStateRef.current = {
                          id: item.id,
                          mode: 'resize',
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: item.xPct,
                          origY: item.yPct,
                          origW: item.wPct,
                          origH: item.hPct
                        };
                      }}
                      className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-cyan-400 border-2 border-slate-950 cursor-nwse-resize"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="border border-dashed border-slate-800 rounded-xl p-8 text-center font-mono text-xs text-slate-400 space-y-2 bg-slate-950/40">
          <div className="text-cyan-400 font-bold text-sm">
            {isLoading
              ? (lang === 'en' ? 'Loading PDF...' : 'PDF লোড হচ্ছে...')
              : (lang === 'en' ? 'Online PDF Editor — 100% Client-Side' : 'অনলাইন PDF এডিটর — সম্পূর্ণ অফলাইন ও নিরাপদ')}
          </div>
          <p className="max-w-xl mx-auto leading-relaxed">
            {lang === 'en'
              ? 'Upload any PDF above to edit or delete existing text, add new text, whiteout sensitive areas, and insert images or handwritten/typed signatures — zero server uploads.'
              : 'যেকোনো PDF আপলোড করে লেখা পরিবর্তন বা ডিলিট করুন, নতুন লেখা যোগ করুন, অপ্রয়োজনীয় অংশ মুছুন এবং ছবি বা স্বাক্ষর বসিয়ে ডাউনলোড করুন।'}
          </p>
        </div>
      )}

      {/* Signature Pad Modal */}
      {isSigModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-cyan-500/40 bg-slate-900 p-5 space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white uppercase">
                {lang === 'en' ? 'Add Signature' : 'স্বাক্ষর যোগ করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setIsSigModalOpen(false)}
                className="text-slate-400 hover:text-white px-2 py-0.5"
              >
                ✕
              </button>
            </div>

            <div className="flex gap-2">
              {(['draw', 'type', 'upload'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSigMode(m)}
                  className={`flex-1 py-1.5 rounded border uppercase ${
                    sigMode === m
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                      : 'border-slate-700 bg-slate-950 text-slate-400'
                  }`}
                >
                  {m === 'draw' ? (lang === 'en' ? 'Draw' : 'আঁকুন') : m === 'type' ? (lang === 'en' ? 'Type' : 'টাইপ') : (lang === 'en' ? 'Upload' : 'আপলোড')}
                </button>
              ))}
            </div>

            {sigMode !== 'upload' && (
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{lang === 'en' ? 'Ink:' : 'কালি:'}</span>
                {['#0f172a', '#1d4ed8', '#047857'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSigColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full border-2 ${sigColor === c ? 'border-cyan-400 scale-110' : 'border-slate-600'}`}
                  />
                ))}
              </div>
            )}

            {sigMode === 'draw' && (
              <div className="space-y-2">
                <canvas
                  ref={sigCanvasRef}
                  width={390}
                  height={150}
                  onPointerDown={startSigDraw}
                  onPointerMove={moveSigDraw}
                  onPointerUp={endSigDraw}
                  onPointerLeave={endSigDraw}
                  className="w-full h-[150px] bg-white rounded border border-slate-700 touch-none cursor-crosshair"
                />
                <button
                  type="button"
                  onClick={clearSigCanvas}
                  className="text-slate-400 hover:text-white underline"
                >
                  {lang === 'en' ? 'Clear Pad' : 'মুছুন'}
                </button>
              </div>
            )}

            {sigMode === 'type' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={typedSig}
                  onChange={(e) => setTypedSig(e.target.value)}
                  placeholder={lang === 'en' ? 'Type your full name...' : 'আপনার নাম লিখুন...'}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white outline-none focus:border-cyan-400"
                />
                <div
                  style={{ color: sigColor, fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                  className="bg-white rounded p-3 text-2xl text-center min-h-[60px] flex items-center justify-center"
                >
                  {typedSig || 'Habibur Rahaman Rana'}
                </div>
              </div>
            )}

            {sigMode === 'upload' && (
              <div className="space-y-2">
                <input
                  ref={sigUploadRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleSignatureImageUpload}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-slate-300"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsSigModalOpen(false)}
                className="px-3 py-1.5 rounded border border-slate-700 text-slate-300"
              >
                {lang === 'en' ? 'Cancel' : 'বাতিল'}
              </button>
              {sigMode !== 'upload' && (
                <button
                  type="button"
                  onClick={insertSignatureFromModal}
                  className="px-4 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold"
                >
                  {lang === 'en' ? 'Insert Signature' : 'স্বাক্ষর বসান'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
