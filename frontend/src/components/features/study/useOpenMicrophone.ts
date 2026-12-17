import { useEffect, useState } from "react";
import { holdAudioOutput } from "@/lib/speak";

const SETTLE_MS = 1500;

function sharesMicrophone(): boolean {
  const { userAgent, maxTouchPoints } = navigator;
  const isMobile = /Android|iPhone|iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  return !isMobile && Boolean(navigator.mediaDevices?.getUserMedia);
}

export function useOpenMicrophone(active: boolean): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let stream: MediaStream | null = null;
    let releaseOutput: (() => void) | null = null;

    async function open() {
      try {
        if (!sharesMicrophone()) return;
        const opened = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
        if (cancelled) {
          opened.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = opened;
        releaseOutput = holdAudioOutput();
        await new Promise((resolve) => window.setTimeout(resolve, SETTLE_MS));
      } catch {
        return;
      }
    }

    open().then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      releaseOutput?.();
      setReady(false);
    };
  }, [active]);

  return active && ready;
}
