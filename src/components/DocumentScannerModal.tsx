import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileCheck2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Booking, ScannedDocument } from '../types';

interface DocumentScannerModalProps {
  booking: Booking | null;
  onClose: () => void;
  onUploadDocument: (bookingId: string, doc: ScannedDocument) => void;
  onDeleteDocument?: (bookingId: string, docId: string) => void;
}

export const DocumentScannerModal: React.FC<DocumentScannerModalProps> = ({
  booking,
  onClose,
  onUploadDocument,
  onDeleteDocument,
}) => {
  const [docType, setDocType] = useState<'POD' | 'LR'>('POD');
  const [cameraState, setCameraState] = useState<'starting' | 'active' | 'unavailable'>('starting');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [capturedRawUrl, setCapturedRawUrl] = useState<string | null>(null);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [useScanFilter, setUseScanFilter] = useState<boolean>(true);
  const [previewDoc, setPreviewDoc] = useState<ScannedDocument | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCameraStream();
    setCameraState('starting');
    setCameraError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraState('unavailable');
      setCameraError('Browser camera stream uplabdh nahi hai. Neeche se photo upload karein.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraState('active');
    } catch {
      setCameraState('unavailable');
      setCameraError(
        'Camera access nahi mila ya device par camera nahi hai. Aap gallery / camera file se POD ya LR upload kar sakte hain.'
      );
    }
  }, [facingMode, stopCameraStream]);

  useEffect(() => {
    if (!booking) {
      stopCameraStream();
      setCapturedRawUrl(null);
      setEnhancedUrl(null);
      setPreviewDoc(null);
      return;
    }

    if (!capturedRawUrl) {
      startCamera();
    }

    return () => {
      stopCameraStream();
    };
  }, [booking, capturedRawUrl, startCamera, stopCameraStream]);

  const applyDocumentEnhance = useCallback((sourceDataUrl: string) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 1200;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        const boosted = Math.min(255, Math.max(0, (lum - 128) * 1.45 + 138));
        data[i] = boosted;
        data[i + 1] = boosted;
        data[i + 2] = boosted;
      }
      ctx.putImageData(imgData, 0, 0);
      setEnhancedUrl(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.src = sourceDataUrl;
  }, []);

  if (!booking) return null;

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const rawUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCameraStream();
    setCapturedRawUrl(rawUrl);
    applyDocumentEnhance(rawUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        stopCameraStream();
        setCapturedRawUrl(reader.result);
        applyDocumentEnhance(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleConfirmUpload = () => {
    const finalUrl = useScanFilter && enhancedUrl ? enhancedUrl : capturedRawUrl;
    if (!finalUrl) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newDoc: ScannedDocument = {
      id: `DOC-${Date.now().toString().slice(-5)}`,
      docType,
      imageDataUrl: finalUrl,
      capturedAt: `Aaj, ${nowTime}`,
      fileName: `${booking.id}_${docType}_${Date.now().toString().slice(-4)}.jpg`,
    };

    onUploadDocument(booking.id, newDoc);
    setCapturedRawUrl(null);
    setEnhancedUrl(null);
  };

  const uploadedDocs = booking.documents ?? [];
  const activePreviewUrl = useScanFilter && enhancedUrl ? enhancedUrl : capturedRawUrl;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#075E54] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="scanner-modal-title" className="text-base font-bold truncate">
                Document Scanner · {booking.id}
              </h2>
              <p className="text-xs text-[#D9FDD3] truncate">
                {booking.routeLabel} · POD ya LR Scan &amp; Upload
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Close Document Scanner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Document Type Selector */}
          <div>
            <span className="block text-xs font-bold text-[#54656F] mb-2">
              Document Type Chunein
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'POD', title: 'POD', sub: 'Proof of Delivery' },
                  { id: 'LR', title: 'LR', sub: 'Lorry Receipt / Bilty' },
                ] as const
              ).map((item) => {
                const selected = docType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDocType(item.id)}
                    aria-pressed={selected}
                    className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#008069] text-white border-[#008069]'
                        : 'bg-[#F0F2F5] text-[#111B21] border-[#E9EDEF] hover:border-[#008069]'
                    }`}
                  >
                    <div className="text-sm font-extrabold">{item.title}</div>
                    <div
                      className={`text-[11px] ${
                        selected ? 'text-[#D9FDD3]' : 'text-[#54656F]'
                      }`}
                    >
                      {item.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Camera Viewfinder OR Captured Scan Review */}
          {activePreviewUrl ? (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-[#D1D7DB] bg-[#111B21]">
                <img
                  src={activePreviewUrl}
                  alt={`Scanned ${docType} preview`}
                  className="w-full max-h-64 object-contain mx-auto"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setUseScanFilter((v) => !v)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    useScanFilter
                      ? 'bg-[#D9FDD3] border-[#008069] text-[#075E54]'
                      : 'bg-[#F0F2F5] border-[#D1D7DB] text-[#111B21]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {useScanFilter ? 'Scan Filter: Sharp B&W' : 'Original Color'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCapturedRawUrl(null);
                    setEnhancedUrl(null);
                  }}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#E9EDEF] text-xs font-bold text-[#111B21] flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retake Scan
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmUpload}
                className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-4 py-3 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Upload {docType} to Booking {booking.id}
                </span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-[#111B21] border border-[#D1D7DB] aspect-[4/3] flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className={`w-full h-full object-cover ${
                    cameraState === 'active' ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {cameraState === 'active' && (
                  <div className="absolute inset-4 pointer-events-none border-2 border-dashed border-[#25D366]/80 rounded-xl flex items-end justify-center pb-2">
                    <span className="px-3 py-1 rounded-full bg-[#111B21]/80 text-white text-[11px] font-semibold">
                      {docType} paper ko box ke andar rakhein
                    </span>
                  </div>
                )}

                {cameraState === 'starting' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2 p-4 text-center">
                    <RefreshCw className="w-6 h-6 animate-spin text-[#25D366]" />
                    <span className="text-xs font-semibold">Camera shuru ho raha hai...</span>
                  </div>
                )}

                {cameraState === 'unavailable' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-2.5 p-5 text-center bg-[#111B21]">
                    <Camera className="w-8 h-8 text-[#25D366]" />
                    <p className="text-xs text-[#D1D7DB] max-w-xs leading-relaxed">
                      {cameraError}
                    </p>
                  </div>
                )}
              </div>

              {/* Camera Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                {cameraState === 'active' ? (
                  <>
                    <button
                      type="button"
                      onClick={handleCaptureFrame}
                      className="flex-1 min-h-[48px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-4 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      Capture {docType}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
                      }
                      className="min-h-[48px] px-3.5 rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#E9EDEF] text-[#111B21] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Flip
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="min-h-[46px] px-4 rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#E9EDEF] text-[#111B21] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Retry Camera
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-h-[46px] rounded-full border border-[#BBEBC0] bg-[#D9FDD3] hover:bg-[#c6f6bf] text-[#075E54] font-bold text-xs sm:text-sm px-4 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>{cameraState === 'active' ? 'File Upload' : 'Camera / Gallery Upload'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Uploaded Documents List */}
          {uploadedDocs.length > 0 && (
            <div className="pt-2 border-t border-[#E9EDEF] space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#111B21]">
                <span className="flex items-center gap-1.5 text-[#008069]">
                  <FileCheck2 className="w-4 h-4" />
                  Uploaded Documents ({uploadedDocs.length})
                </span>
              </div>

              <div className="space-y-2">
                {uploadedDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-xl border border-[#E9EDEF] bg-[#F0F2F5] p-2.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                    >
                      <img
                        src={doc.imageDataUrl}
                        alt={`${doc.docType} document`}
                        className="w-12 h-12 rounded-lg object-cover border border-[#D1D7DB] bg-white shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#111B21]">
                          {doc.docType} Document
                        </div>
                        <div className="text-[11px] text-[#54656F] truncate">
                          {doc.capturedAt} · {doc.fileName}
                        </div>
                      </div>
                    </button>

                    {onDeleteDocument && (
                      <button
                        type="button"
                        onClick={() => onDeleteDocument(booking.id, doc.id)}
                        aria-label={`Delete ${doc.docType} document`}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[#54656F] hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fullscreen Thumbnail Preview inside modal */}
          {previewDoc && (
            <div className="rounded-2xl border border-[#BBEBC0] bg-[#D9FDD3]/50 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#111B21]">
                <span>
                  {previewDoc.docType} · {previewDoc.capturedAt}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="text-[#008069] hover:underline cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
              <img
                src={previewDoc.imageDataUrl}
                alt={previewDoc.docType}
                className="w-full max-h-60 object-contain rounded-xl bg-white border border-[#E9EDEF]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
