"use client";

import {useEffect, useRef} from "react";
import {coverFrames, drawCover, drawScene, sceneFrames} from "./anidoodle/comic";

export function StoryDoodle({scene,animated,replay=0}: {scene: string;animated:boolean;replay?:number}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cover = scene === "cover";

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const end = cover ? coverFrames : sceneFrames;
    let frame = animated ? 0 : end;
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
      if (lastTime !== null) frame = cover ? (frame + (time - lastTime) * .03) % (end + 35) : Math.min(end, frame + (time - lastTime) * .03);
      lastTime = time;
      paint();
      request = animated && (cover || frame < end) ? requestAnimationFrame(step) : 0;
    }
    function sync() {
      cancelAnimationFrame(request);
      lastTime = null;
      if (!animated) frame = end;
      paint();
      if (visible && !document.hidden && animated && (cover || frame < end)) request = requestAnimationFrame(step);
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
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(request);
      size.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [cover, scene, replay, animated]);

  return <canvas aria-hidden="true" ref={canvas} className={cover ? "cover-doodle" : "scene-doodle"}/>;
}
