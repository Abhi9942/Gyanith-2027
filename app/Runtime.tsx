"use client";
import { preload } from "react-dom";
import { useEffect, useRef } from "react";
type Asset = { src: string; module: boolean; defer: boolean };
export default function Runtime({ scripts }: { scripts: Asset[] }) {
  for (const asset of scripts) {
    if (!asset.module) preload(asset.src, { as: "script" });
  }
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
