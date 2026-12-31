"use client";
import { preload } from "react-dom";
import { useEffect, useRef } from "react";
type Asset = { src: string; module: boolean; defer: boolean };
export default function Runtime({ scripts }: { scripts: Asset[] }) {
  for (const asset of scripts) {
    if (!asset.module) preload(asset.src, { as: "script" });
  }
  useEffect(() => {
    const bar = document.getElementById("festivalBar");
    const footer = document.getElementById("festivalFoot");
    if (!bar || !footer || !window.IntersectionObserver) return;

    // A short page can show the footer immediately. Keep navigation at the top.
    const sync = () => bar.toggleAttribute("data-at-footer", window.scrollY > 1);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        sync();
        window.addEventListener("scroll", sync, { passive: true });
      } else {
        window.removeEventListener("scroll", sync);
        bar.removeAttribute("data-at-footer");
      }
    }, { rootMargin: "0px 0px -1px 0px" });
    observer.observe(footer);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", sync);
      bar.removeAttribute("data-at-footer");
    };
  }, []);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Start DOM controllers only once React has hydrated their elements.
    for (const asset of scripts) {
      const script = document.createElement("script");
      script.async = false;
      if (asset.module) script.type = "module";
      script.src = asset.src;
      document.body.append(script);
    }
  }, [scripts]);
  return null;
}
