"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { compressImage, formatProcessingError } from "@/lib/image/processing";
import { fitFilesIntoQueue, getQueueLimit, QUEUE_CAPACITY_CONFIG } from "@/lib/image/queue-capacity";
import { validateImageFile } from "@/lib/image/validation";

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useCompressionQueue() {
  const [items, setItems] = useState([]);
  const itemsRef = useRef([]);
  const [queueLimit, setQueueLimit] = useState(QUEUE_CAPACITY_CONFIG.fallbackLimit);
  const capacityReadyRef = useRef(null);
  if (!capacityReadyRef.current) {
    let resolveCapacity;
    const promise = new Promise((resolve) => { resolveCapacity = resolve; });
    capacityReadyRef.current = { promise, resolve: resolveCapacity };
  }
  const outputsRef = useRef(new Map());
  const runningRef = useRef(false);
  const [isRunning, setIsRunning] = useState(false);
  const currentRef = useRef(null);
  const pausedRef = useRef(false);
  const generationRef = useRef(0);
  const validationChainRef = useRef(Promise.resolve());

  useEffect(() => {
    let mounted = true;
    getQueueLimit().then((limit) => {
      if (!mounted) return;
      setQueueLimit(limit);
      capacityReadyRef.current.resolve(limit);
    });
    return () => { mounted = false; };
  }, []);

  const updateItems = useCallback((updater) => {
    const next = typeof updater === "function" ? updater(itemsRef.current) : updater;
    itemsRef.current = next;
    setItems(next);
  }, []);

  const patchItem = useCallback((id, patch) => {
    updateItems((previous) =>
      previous.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }, [updateItems]);

  const addFiles = useCallback(async (files) => {
    const detectedLimit = await capacityReadyRef.current.promise;
    const { accepted, skippedCount } = fitFilesIntoQueue(
      files,
      itemsRef.current.length,
      detectedLimit,
    );
    const added = accepted.map((file) => ({
      id: createId(),
      file,
      previewUrl: URL.createObjectURL(file),
      outputUrl: null,
      status: "checking",
      progress: 0,
      validation: null,
      result: null,
      error: null,
    }));

    if (!added.length) return { addedCount: 0, skippedCount, limit: detectedLimit };

    updateItems((previous) => [...previous, ...added]);
    const generation = generationRef.current;
    const validationWork = async () => {
      for (const item of added) {
        if (generation !== generationRef.current) break;
        try {
          const validation = await validateImageFile(item.file);
          if (generation !== generationRef.current) break;
          patchItem(item.id, { validation, status: "queued", progress: 0 });
        } catch (error) {
          if (generation !== generationRef.current) break;
          patchItem(item.id, {
            status: "error",
            error: formatProcessingError(error),
          });
        }
      }
    };

    const task = validationChainRef.current.then(validationWork, validationWork);
    validationChainRef.current = task.catch(() => {});
    task.catch(() => {});
    return { addedCount: added.length, skippedCount, limit: detectedLimit };
  }, [patchItem, updateItems]);

  const startQueue = useCallback(async (settings) => {
    if (runningRef.current) return;
    if (!itemsRef.current.some((item) => item.status === "queued")) return;

    runningRef.current = true;
    pausedRef.current = false;
    const generation = generationRef.current;
    setIsRunning(true);

    try {
      while (!pausedRef.current && generation === generationRef.current) {
        const item = itemsRef.current.find((candidate) => candidate.status === "queued");
        if (!item) break;

        const controller = new AbortController();
        currentRef.current = { id: item.id, controller };
        patchItem(item.id, { status: "processing", progress: 1, error: null });

        try {
          const result = await compressImage(
            item.file,
            settings,
            controller.signal,
            (progress) => {
              const active = itemsRef.current.find((candidate) => candidate.id === item.id);
              if (!active || active.progress === progress) return;
              patchItem(item.id, { progress });
            },
          );

          if (generation !== generationRef.current || controller.signal.aborted) continue;
          const outputUrl = URL.createObjectURL(result.blob);
          outputsRef.current.set(item.id, result.blob);
          patchItem(item.id, {
            status: "completed",
            progress: 100,
            result,
            outputUrl,
          });
        } catch (error) {
          if (generation !== generationRef.current) continue;
          patchItem(item.id, {
            status: controller.signal.aborted ? "cancelled" : "error",
            error: formatProcessingError(error),
            progress: 0,
          });
        } finally {
          if (currentRef.current?.id === item.id) currentRef.current = null;
        }
      }
    } finally {
      runningRef.current = false;
      currentRef.current = null;
      setIsRunning(false);
    }
  }, [patchItem]);

  const cancelQueue = useCallback(() => {
    pausedRef.current = true;
    currentRef.current?.controller.abort();
  }, []);

  const retryItem = useCallback((id, settings) => {
    const item = itemsRef.current.find((candidate) => candidate.id === id);
    if (!item || !["error", "cancelled"].includes(item.status) || runningRef.current) return;
    patchItem(id, { status: "queued", error: null, progress: 0, result: null });
    startQueue(settings);
  }, [patchItem, startQueue]);

  const removeItem = useCallback((id) => {
    if (currentRef.current?.id === id) return;
    const item = itemsRef.current.find((candidate) => candidate.id === id);
    if (!item) return;
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    outputsRef.current.delete(id);
    updateItems((previous) => previous.filter((candidate) => candidate.id !== id));
  }, [updateItems]);

  const clearQueue = useCallback(() => {
    generationRef.current += 1;
    pausedRef.current = true;
    currentRef.current?.controller.abort();
    for (const item of itemsRef.current) {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    }
    outputsRef.current.clear();
    updateItems([]);
  }, [updateItems]);

  const getOutput = useCallback((id) => outputsRef.current.get(id), []);

  useEffect(() => () => {
    generationRef.current += 1;
    currentRef.current?.controller.abort();
    for (const item of itemsRef.current) {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    }
    outputsRef.current.clear();
  }, []);

  return {
    items,
    queueLimit,
    isRunning,
    addFiles,
    startQueue,
    cancelQueue,
    retryItem,
    removeItem,
    clearQueue,
    getOutput,
  };
}
