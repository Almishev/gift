"use client";

import { useEffect, useRef, useState } from "react";

type PanoramaImage = {
  addEventListener: (type: string, listener: () => void) => void;
  rotation: { y: number };
};

type PanoramaViewer = {
  add: (panorama: PanoramaImage) => void;
  destroy?: () => void;
};

type PanolensApi = {
  ImagePanorama: new (source: string) => PanoramaImage;
  Viewer: new (options: Record<string, unknown>) => PanoramaViewer;
};

declare global {
  interface Window {
    PANOLENS?: PanolensApi;
  }
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-src="${src}"]`);
    if (existing?.dataset.loaded === "true") {
      resolve();
      return;
    }
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(src)), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.src = src;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(src));
    document.body.appendChild(script);
  });
}

export default function Panorama() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let viewer: PanoramaViewer | null = null;
    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    (async () => {
      try {
        await loadScript("/vendor/three.min.js?v=105");
        await loadScript("/vendor/panolens.min.js?v=2");
        if (cancelled || !container || !window.PANOLENS) return;

        const panorama = new window.PANOLENS.ImagePanorama("/panorama.jpg");
        panorama.addEventListener("load", () => {
          if (!cancelled) setPhase("ready");
        });
        panorama.addEventListener("error", () => {
          if (!cancelled) setPhase("error");
        });

        viewer = new window.PANOLENS.Viewer({
          container,
          autoRotate: !reducedMotion,
          autoRotateSpeed: 0.35,
          autoRotateActivationDuration: 1800,
          controlBar: true,
          cameraFov: 75,
        });
        viewer.add(panorama);
      } catch {
        if (!cancelled) setPhase("error");
      }
    })();

    return () => {
      cancelled = true;
      try {
        viewer?.destroy?.();
      } catch {
        container.replaceChildren();
      }
    };
  }, []);

  return (
    <>
      <div ref={containerRef} className="panorama-stage" />
      {phase !== "ready" && (
        <p className="panorama-status">
          {phase === "error"
            ? "The panorama could not be opened."
            : "Opening the full circle…"}
        </p>
      )}
    </>
  );
}
