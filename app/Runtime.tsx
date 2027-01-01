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
  useEffect(() => {
    const bar = document.getElementById("festivalBar");
    const row = bar?.querySelector<HTMLElement>(".navRow");
    const reveal = bar?.querySelector<HTMLButtonElement>(".revealNav");
    if (!bar || !row || !reveal) return;

    // Accumulate small trackpad movements but ignore scroll bounce and jitter.
    let anchor = window.scrollY;
    const compact = (on: boolean) => {
      if (on && (document.body.classList.contains("open") || row.matches(":has(:focus-visible)") && !matchMedia("(pointer:coarse)").matches)) return;
      if (on === bar.hasAttribute("data-compact")) return;
      bar.toggleAttribute("data-compact", on);
      row.inert = on;
    };
    const expand = () => {
      anchor = window.scrollY;
      compact(false);
    };
    const onScroll = () => {
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - innerHeight));
      if (y <= 64) {
        anchor = y;
        compact(false);
      } else if (Math.abs(y - anchor) >= 12) {
        compact(y > anchor);
        anchor = y;
      }
    };
    // The city tour consumes wheel and swipe steps without moving scrollY.
    const onStep = (event: Event) => compact((event as CustomEvent<number>).detail > 0);
    const onReveal = (event: MouseEvent) => {
      expand();
      if (!event.detail) row.querySelector("a")?.focus({preventScroll:true});
    };
    let pending=0
    const queueScroll=()=>{if(!pending)pending=requestAnimationFrame(()=>{pending=0;onScroll()})}
    window.addEventListener("scroll", queueScroll, {passive:true});
    window.addEventListener("festival:navigate", expand);
    window.addEventListener("festival:tour-step", onStep);
    reveal.addEventListener("click", onReveal);
    return () => {
      cancelAnimationFrame(pending)
      window.removeEventListener("scroll", queueScroll);
      window.removeEventListener("festival:navigate", expand);
      window.removeEventListener("festival:tour-step", onStep);
      reveal.removeEventListener("click", onReveal);
      expand();
    };
  }, []);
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
    <link rel="stylesheet" href="/liquid.css?v=glass3" precedence="festival" />
    <link rel="stylesheet" href="/spotlight.css?v=glass3" precedence="festival" />
    <PageReveal />
  </>;
}
