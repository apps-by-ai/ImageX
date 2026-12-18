"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  AlertCircle,
  ArrowDownToLine,
  Check,
  ChevronDown,
  FileArchive,
  FileImage,
  Info,
  LoaderCircle,
  LockKeyhole,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useCompressionQueue } from "@/hooks/use-compression-queue";
import { SUPPORTED_IMAGE_FORMATS } from "@/lib/image/formats";

const ACCEPTED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[unit]}`;
}

function formatDimensions(dimensions) {
  return dimensions?.width && dimensions?.height
    ? `${dimensions.width.toLocaleString()} × ${dimensions.height.toLocaleString()}`
    : "—";
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function getReduction(originalSize, outputSize) {
  if (!originalSize) return null;
  return ((originalSize - outputSize) / originalSize) * 100;
}

function StatusBadge({ status }) {
  const labels = {
    checking: "Checking file",
    queued: "In queue",
    processing: "Compressing",
    completed: "Complete",
    error: "Could not process",
    cancelled: "Cancelled",
  };
  return (
    <span className={`compress-status status-${status}`}>
      {status === "processing" && <LoaderCircle className="spin-icon" aria-hidden="true" size={12} />}
      {labels[status] ?? status}
    </span>
  );
}

function ImageRow({ item, onDownload, onRetry, onRemove, canRetry, disabled }) {
  const lossy = item.validation?.mime !== "image/png";
  const reduction = item.result ? getReduction(item.file.size, item.result.blob.size) : null;

  return (
    <article className={`compress-file-row ${item.status === "processing" ? "is-processing" : ""}`}>
      <div className="compress-file-main">
        <div className="compress-thumbnails">
          {item.previewUrl ? <img src={item.previewUrl} alt="" loading="lazy" decoding="async" /> : <FileImage aria-hidden="true" />}
          {item.outputUrl && <span className="preview-divider" aria-hidden="true">→</span>}
          {item.outputUrl && <img src={item.outputUrl} alt="" loading="lazy" decoding="async" />}
        </div>
        <div className="compress-file-name">
          <strong title={item.file.name}>{item.file.name}</strong>
          <span>{item.validation ? `${SUPPORTED_IMAGE_FORMATS[item.validation.mime]?.label} · ${formatDimensions(item.validation)} · ${formatBytes(item.file.size)}` : formatBytes(item.file.size)}</span>
        </div>
        <StatusBadge status={item.status} />
        {(item.status === "error" || item.status === "cancelled") && item.error && (
          <p className="compress-row-error"><AlertCircle aria-hidden="true" size={14} /> {item.error}</p>
        )}
        {item.status === "processing" && (
          <div className="compress-row-progress" role="progressbar" aria-label={`Compressing ${item.file.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.progress}>
            <span className="compress-row-progress-fill" style={{ width: `${item.progress}%` }} />
            <i className="compress-progress-activity" aria-hidden="true" />
          </div>
        )}
        {item.result && (
          <div className="compress-row-result">
            <span><b>{formatBytes(item.file.size)}</b> → <b>{formatBytes(item.result.blob.size)}</b></span>
            <span>{formatDimensions(item.result.outputDimensions)}</span>
            <span className={reduction >= 0 ? "saving-positive" : "saving-negative"}>
              {reduction >= 0 ? `${reduction.toFixed(1)}% smaller` : `${Math.abs(reduction).toFixed(1)}% larger`}
            </span>
            {item.result.targetMet === false && <span className="target-warning">Target size not reached</span>}
            <span className="metadata-result">
              {item.result.metadataStatus === "preserved" ? "JPEG EXIF preserved" : item.result.metadataStatus === "unsupported" ? "EXIF not supported for this format" : item.result.metadataStatus === "warning" ? "EXIF could not be verified" : item.result.metadataStatus === "none" ? "No EXIF found" : "Metadata removed"}
              <span className="metadata-tooltip" tabIndex={0} aria-label={item.result.metadataMessage}>
                <Info aria-hidden="true" size={13} /><span role="tooltip">{item.result.metadataMessage}</span>
              </span>
            </span>
          </div>
        )}
      </div>
      <div className="compress-file-actions">
        {item.status === "completed" && (
          <button className="icon-button download-file-button" type="button" onClick={() => onDownload(item)} aria-label={`Download compressed ${item.file.name}`} title="Download compressed image">
            <ArrowDownToLine aria-hidden="true" size={17} />
          </button>
        )}
        {canRetry && (
          <button className="icon-button" type="button" onClick={() => onRetry(item.id)} disabled={disabled} aria-label={`Retry ${item.file.name}`} title="Retry">
            <RotateCcw aria-hidden="true" size={16} />
          </button>
        )}
        {item.status !== "processing" && (
          <button className="icon-button remove-file-button" type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.file.name}`} title="Remove from queue">
            <X aria-hidden="true" size={16} />
          </button>
        )}
        {lossy && item.status === "checking" && <span className="sr-only">Checking supported image</span>}
      </div>
    </article>
  );
}

export function ImageCompressorTool() {
  const queue = useCompressionQueue();
  const [quality, setQuality] = useState(75);
  const [targetEnabled, setTargetEnabled] = useState(false);
  const [targetSizeMB, setTargetSizeMB] = useState("1");
  const [dimensionEnabled, setDimensionEnabled] = useState(false);
  const [maxDimension, setMaxDimension] = useState("2560");
  const [preserveMetadata, setPreserveMetadata] = useState(false);
  const [zipState, setZipState] = useState("idle");
  const [zipError, setZipError] = useState("");
  const [queueNotice, setQueueNotice] = useState("");

  const addFiles = useCallback(async (files) => {
    const result = await queue.addFiles(files);
    if (result.skippedCount > 0) {
      setQueueNotice(result.addedCount > 0
        ? `Added ${result.addedCount} image${result.addedCount === 1 ? "" : "s"}; ${result.skippedCount} skipped because this device's queue limit is ${result.limit}.`
        : `The queue is full at ${result.limit} images. ${result.skippedCount} image${result.skippedCount === 1 ? " was" : "s were"} skipped.`);
    } else if (result.addedCount > 0) {
      setQueueNotice("");
    }
    return result;
  }, [queue.addFiles]);

  useEffect(() => {
    const handlePaste = (event) => {
      const files = Array.from(event.clipboardData?.items ?? [])
        .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
        .map((item) => item.getAsFile())
        .filter(Boolean);
      if (!files.length) return;
      event.preventDefault();
      void addFiles(files);
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [addFiles]);

  const settings = useMemo(() => ({
    quality: quality / 100,
    targetSizeMB: targetEnabled ? Number(targetSizeMB) || 0 : 0,
    maxDimension: dimensionEnabled ? Number(maxDimension) || 0 : 0,
    preserveMetadata,
  }), [dimensionEnabled, maxDimension, preserveMetadata, quality, targetEnabled, targetSizeMB]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: ACCEPTED_TYPES,
    multiple: true,
    onDrop: (acceptedFiles, fileRejections) => {
      const rejectedFiles = fileRejections.map(({ file }) => file);
      void addFiles([...acceptedFiles, ...rejectedFiles]);
    },
  });

  const pendingCount = queue.items.filter((item) => ["checking", "queued"].includes(item.status)).length;
  const queuedCount = queue.items.filter((item) => item.status === "queued").length;
  const completedCount = queue.items.filter((item) => item.status === "completed").length;
  const failedCount = queue.items.filter((item) => ["error", "cancelled"].includes(item.status)).length;
  const activeItem = queue.items.find((item) => item.status === "processing");
  const hasFilesCheckingFormat = queue.items.some((item) => item.status === "checking");
  const settledCount = completedCount + failedCount;
  const overallProgress = queue.items.length
    ? Math.round(((settledCount + (activeItem?.progress ?? 0) / 100) / queue.items.length) * 100)
    : 0;
  const hasLossyFiles = queue.items.some((item) => item.validation && item.validation.mime !== "image/png");
  const completedItems = queue.items.filter((item) => item.status === "completed");
  const allFilesCompressed = queue.items.length > 0 && completedCount === queue.items.length;
  const successfulBytes = completedItems.reduce((sum, item) => sum + item.result.blob.size, 0);
  const originalBytes = completedItems.reduce((sum, item) => sum + item.file.size, 0);
  const overallReduction = originalBytes > 0 ? ((originalBytes - successfulBytes) / originalBytes) * 100 : 0;
  const invalidSettings =
    (targetEnabled && !(Number(targetSizeMB) > 0)) ||
    (dimensionEnabled && !(Number(maxDimension) > 0));

  const handleDownload = (item) => {
    const blob = queue.getOutput(item.id);
    if (blob) downloadBlob(blob, item.result.downloadName);
  };

  const handleRetry = (id) => queue.retryItem(id, settings);

  const handleDownloadZip = async () => {
    if (!allFilesCompressed || zipState === "building") return;
    setZipState("building");
    setZipError("");
    try {
      const { Zip, ZipPassThrough } = await import("fflate");
      const files = completedItems.map((item) => ({
        item,
        blob: queue.getOutput(item.id),
      })).filter(({ blob }) => blob);
      if (!files.length) throw new Error("There are no completed images to download yet.");

      const chunks = [];
      const archive = await new Promise((resolve, reject) => {
        const zip = new Zip((error, chunk, final) => {
          if (error) {
            reject(error);
            return;
          }
          if (chunk) chunks.push(chunk);
          if (final) resolve(new Blob(chunks, { type: "application/zip" }));
        });

        (async () => {
          const usedNames = new Set();
          for (const { item, blob } of files) {
            const rawName = item.result.downloadName.replace(/[\\/:*?"<>|]/g, "_");
            let name = rawName;
            let suffix = 2;
            while (usedNames.has(name.toLowerCase())) {
              const dot = rawName.lastIndexOf(".");
              name = dot > 0 ? `${rawName.slice(0, dot)}-${suffix}${rawName.slice(dot)}` : `${rawName}-${suffix}`;
              suffix += 1;
            }
            usedNames.add(name.toLowerCase());
            const entry = new ZipPassThrough(name);
            zip.add(entry);
            entry.push(new Uint8Array(await blob.arrayBuffer()), true);
          }
          zip.end();
        })().catch(reject);
      });

      downloadBlob(archive, "imagex-compressed-images.zip");
      setZipState("idle");
    } catch (error) {
      setZipState("idle");
      setZipError(error?.message || "The ZIP file could not be created. You can still download images individually.");
    }
  };

  const resetSettings = () => {
    setQuality(75);
    setTargetEnabled(false);
    setTargetSizeMB("1");
    setDimensionEnabled(false);
    setMaxDimension("2560");
    setPreserveMetadata(false);
  };

  return (
    <section className="compressor-tool" aria-label="Image compression tool">
      <div className="compressor-layout">
        <div className="compressor-main-column">
          <div className="compressor-section-heading">
            <div>
              <h2>Choose images to compress</h2>
              <p>JPG, PNG, and WebP are supported. Files are processed locally in this browser.</p>
            </div>
            <div className="compressor-heading-actions">
              <span className="queue-limit-counter" aria-live="polite">{queue.items.length} / {queue.queueLimit} images</span>
              <button className="button-outline add-more-button" type="button" onClick={open}>
                <Plus aria-hidden="true" size={16} /> Browse Images
              </button>
            </div>
          </div>

          <div {...getRootProps({
            role: "button",
            className: `compress-dropzone ${isDragActive ? "dropzone-active" : ""}`,
            "aria-label": "Browse images or drop files",
          })}>
            <input {...getInputProps()} aria-label="Select images to compress" />
            <div className="dropzone-icon"><UploadCloud aria-hidden="true" size={24} /></div>
            <div className="dropzone-copy">
              <strong>{isDragActive ? "Drop images to add them" : "Choose images or drag them here"}</strong>
              <span>Choose one image or a batch. No upload to a server.</span>
            </div>
            <small>JPG · JPEG · PNG · WebP</small>
          </div>
          {queueNotice && <p className="queue-capacity-notice" role="status">{queueNotice}</p>}

          {queue.items.length > 0 && (
            <div className="compress-queue-panel">
              <div className="queue-heading">
                <div>
                  <h3>Your queue <span>{queue.items.length}</span></h3>
                  <p>{pendingCount} pending · {completedCount} complete · {failedCount} failed</p>
                </div>
                <button className="text-button clear-queue-button" type="button" onClick={queue.clearQueue}>
                  <Trash2 aria-hidden="true" size={14} /> Clear queue
                </button>
              </div>
              {queue.isRunning && (
              <div className="overall-progress-block">
                <div className="overall-progress-label"><span>Overall progress</span><strong>{overallProgress}%</strong></div>
                <div className="overall-progress-track" role="progressbar" aria-label="Overall compression progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallProgress}>
                  <span className="overall-progress-fill" style={{ width: `${overallProgress}%` }} />
                  <i className="compress-progress-activity" aria-hidden="true" />
                </div>
                {activeItem && <span className="overall-active-name">Working on {activeItem.file.name} · {activeItem.progress}%</span>}
                </div>
              )}
              <div className="compress-file-list">
                {queue.items.map((item) => (
                  <ImageRow
                    key={item.id}
                    item={item}
                    onDownload={handleDownload}
                    onRetry={handleRetry}
                    onRemove={queue.removeItem}
                    canRetry={["error", "cancelled"].includes(item.status)}
                    disabled={queue.isRunning}
                  />
                ))}
              </div>
              {completedItems.length > 0 && (
                <div className="queue-success-summary">
                  <div><Check aria-hidden="true" size={17} /><span>{completedCount} {completedCount === 1 ? "image" : "images"} compressed</span></div>
                  <strong>{overallReduction >= 0 ? `${overallReduction.toFixed(1)}% smaller overall` : `${Math.abs(overallReduction).toFixed(1)}% larger overall`}</strong>
                </div>
              )}
              {zipError && <p className="compress-error-banner" role="alert"><AlertCircle aria-hidden="true" size={16} />{zipError}</p>}
              <div className="queue-actions">
                {queue.isRunning ? (
                  <button className="button-outline cancel-queue-button" type="button" onClick={queue.cancelQueue}>
                    <LoaderCircle className="spin-icon" aria-hidden="true" size={16} /> Cancel processing
                  </button>
                ) : (
                  <button className="button-dark start-queue-button" type="button" onClick={() => queue.startQueue(settings)} disabled={queuedCount === 0 || invalidSettings}>
                    <Play aria-hidden="true" size={16} /> {completedCount || failedCount ? "Process remaining images" : "Start compression"}
                  </button>
                )}
                {completedCount > 0 && (
                  <button className="button-outline zip-download-button" type="button" onClick={handleDownloadZip} disabled={zipState === "building" || !allFilesCompressed}>
                    {zipState === "building" ? <LoaderCircle className="spin-icon" aria-hidden="true" size={16} /> : <FileArchive aria-hidden="true" size={16} />}
                    {zipState === "building" ? "Preparing ZIP…" : "Download all ZIP"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <aside className="compress-settings" aria-labelledby="compress-settings-heading">
          <div className="settings-heading">
            <div><h3 id="compress-settings-heading">Compression settings</h3></div>
            <button className="settings-reset" type="button" onClick={resetSettings} disabled={queue.isRunning}>Reset</button>
          </div>

          <div className="setting-block quality-setting">
            <div className="setting-label-row"><label htmlFor="quality-slider">Image quality</label><output htmlFor="quality-slider">{quality}%</output></div>
            <input id="quality-slider" className="quality-slider" type="range" min="10" max="100" step="1" value={quality} onChange={(event) => setQuality(Number(event.target.value))} disabled={queue.isRunning || (queue.items.length > 0 && !hasLossyFiles && !hasFilesCheckingFormat)} />
            <div className="slider-ends"><span>Smaller file</span><span>More detail</span></div>
            {queue.items.length > 0 && !hasLossyFiles && hasFilesCheckingFormat ? (
              <p className="setting-help">Checking image format. Quality applies to JPEG and WebP; PNG remains lossless.</p>
            ) : queue.items.length > 0 && !hasLossyFiles ? (
              <p className="setting-help">PNG uses lossless encoding; this quality control applies to JPEG and WebP only.</p>
            ) : (
              <p className="setting-help">Controls lossy JPEG and WebP output. PNG remains lossless.</p>
            )}
          </div>

          <div className="setting-block">
            <label className="setting-toggle-row" htmlFor="target-size-toggle">
              <span><strong>Target file size</strong><small>Try to keep each image below a size</small></span>
              <input id="target-size-toggle" type="checkbox" checked={targetEnabled} onChange={(event) => setTargetEnabled(event.target.checked)} disabled={queue.isRunning} />
            </label>
            {targetEnabled && (
              <div className="setting-input-with-unit"><input aria-label="Target file size in megabytes" type="number" min="0.01" step="0.1" value={targetSizeMB} onChange={(event) => setTargetSizeMB(event.target.value)} disabled={queue.isRunning} /><span>MB maximum</span></div>
            )}
            <p className="setting-help">A size target may also reduce image dimensions if needed. Very small targets may not be achievable.</p>
          </div>

          <div className="setting-block">
            <label className="setting-toggle-row" htmlFor="dimension-toggle">
              <span><strong>Limit image dimensions</strong><small>Optional longest-side limit</small></span>
              <input id="dimension-toggle" type="checkbox" checked={dimensionEnabled} onChange={(event) => setDimensionEnabled(event.target.checked)} disabled={queue.isRunning} />
            </label>
            {dimensionEnabled && (
              <div className="setting-input-with-unit"><input aria-label="Maximum longest side in pixels" type="number" min="1" step="100" value={maxDimension} onChange={(event) => setMaxDimension(event.target.value)} disabled={queue.isRunning} /><span>pixels</span></div>
            )}
          </div>

          <div className="metadata-setting">
            <div className="metadata-title-row">
              <label htmlFor="preserve-metadata-toggle">Preserve Metadata (EXIF)</label>
              <span className="metadata-tooltip" tabIndex={0} aria-label="Metadata may include camera manufacturer, camera model, capture date and time, camera settings, GPS coordinates, and other EXIF information.">
                <Info aria-hidden="true" size={15} /><span role="tooltip">Metadata may include camera manufacturer, model, capture time, settings, GPS coordinates, and other supported EXIF information.</span>
              </span>
            </div>
            <label className="setting-toggle-row metadata-toggle" htmlFor="preserve-metadata-toggle">
              <span><strong>{preserveMetadata ? "Metadata preservation on" : "Metadata removed by default"}</strong><small>Supported JPEG EXIF only. GPS and device details may remain.</small></span>
              <input id="preserve-metadata-toggle" type="checkbox" checked={preserveMetadata} onChange={(event) => setPreserveMetadata(event.target.checked)} disabled={queue.isRunning} />
            </label>
            <p className="metadata-privacy-note"><LockKeyhole aria-hidden="true" size={13} /> PNG and WebP EXIF preservation is not supported. Metadata is removed from those output formats.</p>
          </div>

          <div className="browser-note"><Info aria-hidden="true" size={15} /><p>Images stay on your device. Processing uses a worker when supported; some browsers may use the main thread. Large files can use substantial memory.</p><ChevronDown aria-hidden="true" size={14} /></div>
        </aside>
      </div>
    </section>
  );
}
