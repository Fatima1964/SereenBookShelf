"use client";

import {useEffect, useRef, useState} from "react";
import {coverFrames, drawCover, drawScene, sceneFrames} from "./anidoodle/comic";
import {Icon} from "./icons";

export function StoryDoodle({scene}: {scene: string}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [replay, setReplay] = useState(0);
  const cover = scene === "cover";

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const end = cover ? coverFrames : sceneFrames;
    let frame = reduce.matches ? end : 0;
    let visible = false;
    let lastTime: number | null = null;
    let request = 0;
    let pixelWidth = 0, pixelHeight = 0;
    function paint() {
      if (!element || !ctx || !pixelWidth || !pixelHeight) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, pixelWidth, pixelHeight);
      ctx.save();
      ctx.scale(pixelWidth / (cover ? 640 : 94), pixelHeight / (cover ? 380 : 72));
      if (cover) drawCover(ctx, frame);
      else drawScene(ctx, frame, scene);
      ctx.restore();
    }
    function step(time: number) {
      if (lastTime !== null) frame = Math.min(end, frame + (time - lastTime) * .03);
      lastTime = time;
      paint();
      request = frame < end ? requestAnimationFrame(step) : 0;
    }
    function sync() {
      cancelAnimationFrame(request);
      lastTime = null;
      if (reduce.matches) frame = end;
      paint();
      if (visible && !document.hidden && frame < end) request = requestAnimationFrame(step);
    }
    function resize() {
      if (!element) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      pixelWidth = element.width = Math.round(element.clientWidth * ratio);
      pixelHeight = element.height = Math.round(element.clientHeight * ratio);
      paint();
    }
    resize();
    const size = new ResizeObserver(resize);
    size.observe(element);
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    visibility.observe(element);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(request);
      size.disconnect();
      visibility.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [cover, scene, replay]);

  return <>
    <canvas aria-hidden="true" ref={canvas} className={cover ? "cover-doodle" : "scene-doodle"}/>
    {cover && <button type="button" className="replay-doodle" aria-label="Replay cover animation" title="Replay cover animation"
      onClick={() => setReplay(take => take + 1)}><Icon name="replay" size={17}/><span>Replay</span></button>}
  </>;
}
