"use client";

import { useEffect } from "react";
import { revealViewport, revealViewportList } from "@/lib/motion";

/**
 * Watches every [data-reveal-on] element on the page, including ones added
 * later by navigation or tabs, and marks it and the elements it triggers with
 * data-shown, once. The CSS in globals.css does the rest.
 */
export function RevealObserver() {
  useEffect(() => {
    const show = (trigger: HTMLElement) => {
      const each = Number(trigger.dataset.each ?? 0);
      const delay = Number(trigger.dataset.delay ?? 0);
      const mine = [...trigger.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => !el.dataset.revealOn && el.parentElement?.closest("[data-reveal-on]") === trigger);
      mine.forEach((el, i) => {
        const wait = delay + i * each;
        if (wait) el.style.setProperty("--reveal-delay", `${wait}s`);
        el.dataset.shown = "";
      });
      trigger.dataset.shown = "";
    };

    const observer = ({ amount, margin }: { amount: number; margin: string }) => {
      const io: IntersectionObserver = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            io.unobserve(e.target);
            show(e.target as HTMLElement);
          }
        },
        { threshold: amount, rootMargin: margin },
      );
      return io;
    };
    const block = observer(revealViewport);
    const list = observer(revealViewportList);

    const watch = (el: HTMLElement) => {
      if (!("shown" in el.dataset)) (el.dataset.revealOn === "list" ? list : block).observe(el);
    };
    const scan = (root: Document | HTMLElement) => {
      if (root instanceof HTMLElement && root.dataset.revealOn) watch(root);
      root.querySelectorAll<HTMLElement>("[data-reveal-on]").forEach(watch);
    };
    /** An item added to a group that is already showing has no trigger left to wait for. */
    const join = (root: HTMLElement) => {
      for (const el of [root, ...root.querySelectorAll<HTMLElement>("[data-reveal]")])
        if (el.dataset.reveal && !el.dataset.revealOn && el.parentElement?.closest<HTMLElement>("[data-reveal-on]")?.dataset.shown === "") el.dataset.shown = "";
    };

    scan(document);
    const added = new MutationObserver((changes) => {
      for (const c of changes)
        for (const n of c.addedNodes) {
          if (!(n instanceof HTMLElement)) continue;
          scan(n);
          join(n);
        }
    });
    added.observe(document.body, { childList: true, subtree: true });

    return () => {
      added.disconnect();
      block.disconnect();
      list.disconnect();
    };
  }, []);
  return null;
}
