"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Thin top progress bar shown while moving from one page to another.
// No library: it starts when an internal link is clicked (or back/forward is used)
// and finishes when the new URL has rendered. Only `transform` and `opacity` are animated,
// so it stays smooth and cheap.

const SAFETY_MS = 12000; // never leave the bar hanging if something goes wrong

function Progress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const key = search ? `${pathname}?${search}` : pathname;

  const wrapRef = useRef(null);
  const barRef = useRef(null);
  const finishRef = useRef(null);
  const state = useRef({
    active: false,
    width: 0,
    trickle: null,
    safety: null,
    hide: null,
    current: key,
  });

  // Register click / back-forward listeners once
  useEffect(() => {
    const s = state.current;
    const wrap = wrapRef.current;
    const bar = barRef.current;
    if (!wrap || !bar) return undefined;

    const setWidth = (w) => {
      s.width = w;
      bar.style.transform = `scaleX(${w / 100})`;
    };
    const clearTimers = () => {
      clearInterval(s.trickle);
      clearTimeout(s.safety);
      clearTimeout(s.hide);
    };

    const finish = () => {
      if (!s.active) return;
      s.active = false;
      clearInterval(s.trickle);
      clearTimeout(s.safety);
      bar.style.transition = "transform 220ms ease-out";
      setWidth(100);
      s.hide = setTimeout(() => {
        wrap.style.transition = "opacity 260ms ease";
        wrap.style.opacity = "0";
        s.hide = setTimeout(() => {
          bar.style.transition = "none";
          setWidth(0);
        }, 300);
      }, 240);
    };
    finishRef.current = finish;

    const start = () => {
      if (s.active) return;
      clearTimers();
      s.active = true;
      wrap.style.transition = "none";
      wrap.style.opacity = "1";
      bar.style.transition = "none";
      setWidth(0);
      void bar.offsetWidth; // flush styles so the next change animates
      bar.style.transition = "transform 320ms ease-out";
      setWidth(14);
      // Trickle forward, slowing down as it approaches 90%
      s.trickle = setInterval(() => {
        setWidth(s.width + (90 - s.width) * 0.09);
      }, 260);
      s.safety = setTimeout(finish, SAFETY_MS);
    };

    const onClick = (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a =
        e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (
        !a ||
        (a.target && a.target !== "_self") ||
        a.hasAttribute("download")
      )
        return;
      let url;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      const next = url.pathname + url.search;
      const now = window.location.pathname + window.location.search;
      if (next === now) return; // same page or only a #hash change
      start();
    };

    const onPop = () => {
      const now = window.location.pathname + window.location.search;
      if (now !== s.current) start();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      clearTimers();
    };
  }, []);

  // The URL changed. If a skeleton (aria-busy) is still showing, the data is still loading,
  // so keep the bar going and complete it only when the real content replaces the skeleton.
  useEffect(() => {
    const s = state.current;
    s.current = key;
    if (!s.active) return undefined;

    const busy = () => document.querySelector('[aria-busy="true"]');
    if (!busy()) {
      finishRef.current?.();
      return undefined;
    }
    const observer = new MutationObserver(() => {
      if (!busy()) {
        observer.disconnect();
        finishRef.current?.();
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-busy"],
    });
    return () => observer.disconnect();
  }, [key]);

  return (
    <div ref={wrapRef} className="nav-progress" aria-hidden="true">
      <div ref={barRef} className="nav-progress-bar" />
    </div>
  );
}

export default function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <Progress />
    </Suspense>
  );
}
