"use client";
import {useEffect,useRef,useState} from "react";
import {Icon} from "./icons";

const descriptions = {
  morning: "Eric stretches both arms as his alarm clock shakes. Through the window, the school bus rolls away.",
  ride: "Eric, Sophia, Leo, and Aliyah race across the driveway and climb into Mom’s silver car.",
  arrival: "The four friends run up the school steps and through the entrance.",
  exam: "Pencils move across the exam papers. The classroom light goes out, and the children look up.",
  "gray-sky": "A storm gathers above the school. Sophia raises her arm toward the dark clouds.",
  pendants: "The children reach for their necklaces. Their pendants light up and their superhero suits appear.",
  teamwork: "Leo rises above his friends. The four heroes stretch out their hands and push a glowing shield toward the zombies.",
  victory: "Back in everyday clothes, the friends jump, exchange high fives, and wave in the sunny city square."
};

type Clip = keyof typeof descriptions;

export function hasCharacterFilm(scene: string): scene is Clip {
  return Object.prototype.hasOwnProperty.call(descriptions, scene);
}

export function FilmPreview({scene}: {scene: Clip}) {
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 250);
    return () => window.clearTimeout(timer);
  }, []);

  if (!ready) return null;
  return <video className="card-film" src={"/motion/" + scene + ".mp4"} muted playsInline
    autoPlay preload="none" aria-hidden="true" data-visible={playing}
    onPlaying={() => setPlaying(true)} onError={() => setPlaying(false)}/>;
}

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
    <img className="scene-poster" src={"/art/"+scene+".webp"} alt={started && status!=="error" ? descriptions[scene] : alt}/>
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
