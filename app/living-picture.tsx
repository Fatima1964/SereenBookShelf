"use client";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import {CharacterScene,hasCharacterFilm} from "./character-scene";
import {Icon} from "./icons";
import {preparePainting} from "./anidoodle/living-art";
import {drawEffects} from "./anidoodle/scene-effects";

const ratios:Record<string,number> = {ride:1672/941,"gray-sky":1672/941,teamwork:2};
const motionKey="sereen-picture-motion";

export function usePictureMotion() {
  const [enabled,setEnabled]=useState(false);
  const preference=useRef<boolean|null>(null);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    try {
      const saved=localStorage.getItem(motionKey);
      if(saved==="on" || saved==="off") preference.current=saved==="on";
    } catch {}
    function apply() {setEnabled(preference.current ?? !media.matches);}
    apply(); media.addEventListener("change",apply);
    return ()=>media.removeEventListener("change",apply);
  },[]);
  function toggle() {
    preference.current=!enabled; setEnabled(!enabled);
    try {localStorage.setItem(motionKey,enabled?"off":"on");} catch {}
  }
  return {enabled,toggle};
}

export function MotionButton({enabled,toggle}: {enabled:boolean;toggle:()=>void}) {
  return <button type="button" className="picture-control" onClick={toggle}>
    <Icon name={enabled?"pause":"play"} size={16}/>{enabled?"Pause motion":"Play motion"}
  </button>;
}

type PictureProps={scene:string;alt:string;active:boolean;className?:string;priority?:boolean;characterScene?:boolean;preview?:boolean;restart?:number;lazy?:boolean};
export function LivingPicture(props:PictureProps) {
  if(props.characterScene && hasCharacterFilm(props.scene)) {
    return <CharacterScene key={props.scene} scene={props.scene} alt={props.alt} active={props.active}/>;
  }
  return <Picture key={props.scene} {...props} active={props.active && !props.characterScene}/>;
}

function Picture({scene,alt,active,className="",priority=false,preview=false,restart=0,lazy=false}:PictureProps) {
  const photo=useRef<HTMLImageElement>(null);
  const effects=useRef<HTMLCanvasElement>(null);
  const painting=useRef<HTMLSpanElement>(null);

  useEffect(()=>{
    const img=photo.current, fx=effects.current, slot=painting.current;
    if(!active || !img || !fx) return;
    const pen=fx.getContext("2d");
    if(!pen) return;
    const surface=slot ? document.createElement("canvas") : null;
    if (surface) {surface.className="paint-motion"; slot?.appendChild(surface);}
    let visible=false, ready=false, request=0, last:number|null=null, elapsed=0;
    let renderer:ReturnType<typeof preparePainting>;
    const resize=()=>{
      const ratio=Math.min(window.devicePixelRatio||1,1.6,1250/Math.max(1,fx.clientWidth));
      const w=Math.max(1,Math.round(fx.clientWidth*ratio)), h=Math.max(1,Math.round(fx.clientHeight*ratio));
      if(fx.width!==w || fx.height!==h) {
        fx.width=w; fx.height=h;
        if(surface){surface.width=w;surface.height=h;}
      }
    };
    function tick(time:number) {
      if(last===null || time-last>=31) {
        elapsed+=last===null ? 0 : Math.min((time-last)/1000,.15);
        last=time; renderer?.draw(elapsed);
        drawEffects(pen!,scene,elapsed,fx!.width,fx!.height);
      }
      request=requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(request); last=null;
      if(visible && !document.hidden && ready) {
        resize(); request=requestAnimationFrame(tick);
      }
    }
    function loaded() {
      if(ready || !img!.naturalWidth) return;
      ready=true;
      if(surface && !preview) renderer=preparePainting(surface,img!,scene);
      sync();
    }
    resize();
    const size=new ResizeObserver(resize); size.observe(fx);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    visibility.observe(fx);
    document.addEventListener("visibilitychange",sync);
    img.addEventListener("load",loaded);
    if(img.complete) loaded();
    return ()=>{
      cancelAnimationFrame(request); visibility.disconnect(); size.disconnect();
      img.removeEventListener("load",loaded); document.removeEventListener("visibilitychange",sync);
      renderer?.release(); surface?.remove();
    };
  },[active,scene,preview,restart]);
  const ratio=ratios[scene]||1.5;
  return <span className={"living-picture "+className} data-playing={active} data-scene={scene} style={{aspectRatio:ratio,"--picture-ratio":ratio} as CSSProperties}>
    <span className="picture-plane" style={{aspectRatio:ratio}}>
      <img ref={photo} src={"/art/"+scene+".webp"} alt={alt} fetchPriority={priority?"high":undefined} loading={lazy?"lazy":undefined} draggable={false}/>
      {active && <>
        {!preview && <span ref={painting} aria-hidden="true"/>}
        <canvas ref={effects} className="scene-atmosphere" aria-hidden="true"/>
      </>}
    </span>
  </span>;
}
