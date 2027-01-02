"use client";
import { PageReveal } from "../components/ui/liquid-glass-logo-reveal";
import { spotlight } from "../public/spotlight.js";
import { watchGlass } from "./glass";
import { preload } from "react-dom";
import { useEffect, useRef } from "react";
type Asset = { src: string; module: boolean; defer: boolean };
export default function Runtime({ scripts }: { scripts: Asset[] }) {
  for (const asset of scripts) {
    if (!asset.module) preload(asset.src, { as: "script" });
  }
  useEffect(() => watchGlass(document), []);
  useEffect(spotlight, []);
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
  return <>
    <link rel="stylesheet" href="/liquid.css?v=stage33" precedence="festival" />
    <link rel="stylesheet" href="/spotlight.css?v=glass3" precedence="festival" />
    <PageReveal />
  </>;
}
