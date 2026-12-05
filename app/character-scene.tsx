"use client";
import {useEffect,useRef,useState} from "react";
import {Icon} from "./icons";

type Clip = "arrival" | "pendants";

export function CharacterScene({scene,alt,active}: {scene:Clip;alt:string;active:boolean}) {
  const video=useRef<HTMLVideoElement>(null);
  const [started,setStarted]=useState(false);
  const [status,setStatus]=useState<"ready"|"blocked"|"ended"|"error">("ready");
  const url="/motion/"+scene+".mp4";

  useEffect(()=>{
    const player=video.current;
    if(!player) return;
    let visible=false,disposed=false;
    function sync(){
      if(!player) return;
      if(!active || !visible || document.hidden){player.pause();return;}
      if(player.ended || player.error) return;
      if(!player.getAttribute("src")) player.src=url;
      player.play().catch(reason=>{
        if(!disposed && reason.name!=="AbortError") setStatus("blocked");
      });
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(player);
    document.addEventListener("visibilitychange",sync);
    return ()=>{
      disposed=true; observer.disconnect();
      document.removeEventListener("visibilitychange",sync);
      player.pause();
    };
  },[active,url]);

  function replay(){
    const player=video.current;
    if(!player) return;
    if(player.error) player.load();
    if(!player.getAttribute("src")) player.src=url;
    if(player.readyState>0) player.currentTime=0;
    player.play().catch(()=>setStatus("blocked"));
  }

  return <span className="living-picture character-scene">
    <img className="scene-poster" src={"/art/"+scene+".webp"} alt={alt}/>
    <video ref={video} className="character-film" aria-hidden="true" muted playsInline preload="none"
      data-visible={started && status!=="error"}
      onPlaying={()=>{setStarted(true);setStatus("ready");}}
      onEnded={()=>setStatus("ended")} onError={()=>setStatus("error")}/>
    {active && <button type="button" className="picture-control scene-replay" onClick={replay}>
      <Icon name={status==="blocked" || !started?"play":"replay"} size={15}/>
      {status==="error"?"Retry scene":status==="blocked" || !started?"Play scene":"Replay scene"}
    </button>}
  </span>;
}
