"use client";
import {useState,useRef,useEffect,useCallback} from "react";
import {isStoryPage, pages} from "./book";
import {Icon} from "./icons";
import {Flipbook} from "./flipbook";
import {BookDownload} from "./book-download";
import {FilmPreview,hasCharacterFilm} from "./character-scene";
import {StoryDoodle} from "./story-doodle";
import {LivingPicture,MotionButton,usePictureMotion} from "./living-picture";
import {Recorder} from "./recorder";
import {AuthorAccess} from "./author-access";

type Tracks = Record<number,string>;
type Mode = "cover"|"read"|"studio"|"listen"|"flipbook";
type View = {mode:Mode,page:number};
function fromHash():View {
  if(location.hash==="#flipbook") return {mode:"flipbook",page:1};
  const match=location.hash.match(/^#(read|studio|listen|flipbook)\/([0-9]+)$/);
  return match && isStoryPage(match[2]) ? {mode:match[1] as Mode,page:Number(match[2])}:{mode:"cover",page:2};
}
function Brand(){return <><span className="mark"><Icon name="book" size={23}/></span><span className="brand-text">Sereen’s <i>Bookshelf</i></span></>;}
export default function Home(){
  const [view,setView]=useState<View>({mode:"cover",page:2});
  const motion=usePictureMotion();
  const [replay,setReplay]=useState(0);
  const [preview,setPreview]=useState<string|null>(null);
  const [enlarged,setEnlarged]=useState(false);
  const [tracks,setTracks]=useState<Tracks>({});
  const [editable,setEditable]=useState<boolean|null>(null);
  const [codeAccess,setCodeAccess]=useState(false);
  const [loadError,setLoadError]=useState(false);
  const [large,setLarge]=useState(false);
  const [locked,setLocked]=useState(false);
  const [alert,setAlert]=useState("");
  const lockedRef=useRef(false);
  const currentHash=useRef("");
  const titleRef=useRef<HTMLHeadingElement>(null);
  const illustration=useRef<HTMLDialogElement>(null);
  const setLock=useCallback((value:boolean)=>{lockedRef.current=value;setLocked(value);if(!value)setAlert("");},[]);
  const refresh=useCallback(async ()=>{
    try{const response=await fetch("/api/narration",{cache:"no-store"}); if(!response.ok)throw Error();
      const info=await response.json() as {tracks:Tracks,editable:boolean,authorAccess?:string};setCodeAccess(info.authorAccess==="code");setTracks(info.tracks);setEditable(info.editable);setLoadError(false);
    }catch{setLoadError(true);}
  },[]);
  useEffect(()=>{
    let initial=true;
    function apply(){
      if(lockedRef.current&&location.hash!==currentHash.current){
        history.replaceState(null,"",currentHash.current||location.pathname);
        setAlert("Finish your recording, then save or discard your take before turning the page.");return;
      }
      const withinFlipbook=currentHash.current.startsWith("#flipbook") && location.hash.startsWith("#flipbook");
      currentHash.current=location.hash;
      const route=fromHash();setView(route);setAlert("");setPreview(null);setEnlarged(false);illustration.current?.close();
      const anchor=location.hash==="#pages";
      if(anchor)requestAnimationFrame(()=>document.getElementById("pages")?.scrollIntoView());
      else if(!initial && !withinFlipbook){window.scrollTo(0,0);requestAnimationFrame(()=>titleRef.current?.focus({preventScroll:true}));}
      initial=false;
    }
    apply();refresh();
    try{setLarge(localStorage.getItem("sereen-large-type")==="true");}catch{}
    const unload=(e:BeforeUnloadEvent)=>{if(lockedRef.current){e.preventDefault();e.returnValue="";}};
    window.addEventListener("hashchange",apply);window.addEventListener("beforeunload",unload);
    return ()=>{window.removeEventListener("hashchange",apply);window.removeEventListener("beforeunload",unload);};
  },[refresh]);
  const {mode,page}=view;
  const pageIndex = pages.findIndex(scene => scene.number === page);
  const scene = pages[pageIndex];
  const previousPage = pages[pageIndex - 1];
  const nextPage = pages[pageIndex + 1];
  const firstMissing=pages.find(p=>!tracks[p.number])?.number||2;
  const allRecorded=pages.every(p=>tracks[p.number]);
  const studio=mode==="studio";
  const pageUrl=(n:number)=>"#"+(studio?"studio":"read")+"/"+n;
  function toggleText(){setLarge(!large);try{localStorage.setItem("sereen-large-type",String(!large));}catch{}}
  function stopNavigation(e:React.MouseEvent<HTMLElement>){
    if(lockedRef.current && (e.target as HTMLElement).closest("a[href^='#']")){e.preventDefault();setAlert("Finish your recording, then save or discard your take before turning the page.");}
  }
  if(mode==="flipbook") return <Flipbook page={page} tracks={tracks} motion={motion}/>;
  return <div className="site" data-motion={motion.enabled} onClickCapture={stopNavigation}>
    <a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus();}}>Skip to story</a>
    <header className="mast"><div className="shell mast-inner">
      <a className="brand" href="#cover" aria-label="Sereen’s Bookshelf home"><Brand/></a>
      <nav aria-label="Main navigation"><a href="#pages" className="nav-pages"><Icon name="pages" size={16}/><span>Story pages</span></a><a className={"studio-link"+(studio?" selected":"")} href={"#studio/"+(mode==="cover"?firstMissing:page)}><Icon name="mic" size={17}/><span>Author studio</span></a></nav>
    </div></header>
    <main className="shell" id="main" tabIndex={-1}>
    {mode==="cover"?<>
      <section className="hero" aria-labelledby="book-title">
        <div className="hero-copy">
          <div className="eyebrow"><span className="small-star" aria-hidden="true">✦</span> Illustrated adventure</div>
          <h1 id="book-title" ref={titleRef} tabIndex={-1}><span>Super</span> <em>Kids</em><svg className="title-bolt" aria-hidden="true" viewBox="0 0 45 60"><path d="M26 3 6 32h16l-7 25 26-36H25z"/></svg></h1>
          <div className="cover-byline"><img src="/art/sk.svg" width="41" height="41" alt="SK"/><span>By <strong>Sereen Khatib</strong></span></div>
          <p>A missed bus. A classroom blackout. Four friends with a secret and a city full of zombies.</p>
          <div className="hero-actions">
            <a className="button primary" href="#read/2"><Icon name="book"/>Read the story</a>
            <a className="button outline" href="#flipbook"><Icon name="layers"/>Flipbook view</a>
          </div>
          <BookDownload/>
          {allRecorded && <a className="listen-story" href="#listen/2"><Icon name="headphones" size={18}/>Listen to the story</a>}
        </div>
        <div className="hero-visual">
          <div className="art-stack"><LivingPicture className="cover-art" scene="cover" active={motion.enabled} restart={replay} priority alt="Eric, Sophia, Leo, and Aliyah fly above the city in their superhero suits."/></div>
          <span className="art-label"><span aria-hidden="true">★</span> Superhero fiction</span>
          <StoryDoodle scene="cover" animated={motion.enabled} replay={replay}/>
          <div className="cover-motion-controls">
            <MotionButton {...motion}/>
            {motion.enabled && <button type="button" className="picture-control replay-control" aria-label="Replay cover animation" onClick={()=>setReplay(n=>n+1)}><Icon name="replay" size={16}/></button>}
          </div>
        </div>
      </section>
      <section id="pages" className="contents" aria-labelledby="contents-title">
        <div className="contents-header"><div className="contents-title"><span className="contents-icon"><Icon name="pages" size={22}/></span><h2 id="contents-title">Inside the story</h2></div>
        <span className="count">{pages.length} story pages</span></div>
        <div className="card-grid">{pages.map(s=><a className="scene-card" href={"#read/"+s.number} key={s.number}
          onPointerEnter={e=>{if(e.pointerType!=="touch") setPreview(s.art);}} onPointerLeave={()=>setPreview(null)}
          onFocus={()=>setPreview(s.art)} onBlur={()=>setPreview(null)}>
          <div className="card-art"><LivingPicture scene={s.art} alt={s.alt} active={false} preview lazy/>
            {motion.enabled && preview===s.art && hasCharacterFilm(s.art) && <FilmPreview key={s.art} scene={s.art}/>}
            <span className="page-tab">Page {s.number}</span></div>
          <div className="card-copy"><h3>{s.title}</h3><Icon name="book" size={17}/></div>
        </a>)}</div>
      </section>
    </>:<>
      <div className="reader-tools"><a className="return-link" href="#cover"><Icon name="book" size={17}/>Book cover</a>
        {!studio && <a className="return-link flipbook-switch" href={"#flipbook/"+page}><Icon name="layers" size={17}/>Flipbook view</a>}
        {!studio && <MotionButton {...motion}/>}
        <button className="text-size" aria-pressed={large} onClick={toggleText}><span aria-hidden="true">Aa</span>{large?"Standard text":"Larger text"}</button></div>
      <section className="spread" aria-labelledby="scene-title">
        <div className="spread-art"><LivingPicture scene={scene.art} alt={scene.alt} characterScene={!studio} active={motion.enabled && !studio && !enlarged}/>
          <button className="enlarge" aria-label="Enlarge illustration" onClick={()=>{illustration.current?.showModal();setEnlarged(true);}}><Icon name="expand" size={18}/></button></div>
        <article className="paper">
          <p className="section-kicker"><span></span>{studio?"Author studio":"Super Kids"}<b>·</b>Page {page}</p>
          <div className="scene-heading">
            <h1 id="scene-title" ref={titleRef} tabIndex={-1}>{scene.title}</h1>
            {!studio && <StoryDoodle key={scene.art} scene={scene.art} animated={motion.enabled}/>}
          </div>
          <div className={"prose"+(large?" large":"")}>{scene.paragraphs.map(p=><p key={p}>{p}</p>)}</div>
          {!studio && <div className="reader-audio">{tracks[page]?<><div className="audio-label"><Icon name="headphones" size={18}/>Author’s narration</div>
            <audio key={page+"-"+tracks[page]} aria-label={"Listen to page "+page} controls preload="metadata" autoPlay={mode==="listen"} src={"/api/narration/"+page+"?v="+tracks[page]} onEnded={()=>{if(mode==="listen" && nextPage && tracks[nextPage.number]) location.hash="listen/"+nextPage.number;}}/></>:editable!==false&&<a className="record-page" href={"#studio/"+page}><Icon name="mic" size={17}/>Record this page</a>}</div>}
          {studio && editable === null && !loadError && <p role="status">Opening the studio…</p>}
          {studio && editable !== null && (editable===false && codeAccess ? <AuthorAccess refresh={refresh}/> : editable===false?<p className="feedback">Sign in with the author’s account to record this book.</p>:<Recorder key={page} page={page} revision={tracks[page]} saved={rev=>setTracks(prev=>({...prev,[page]:rev}))} lock={setLock} refresh={refresh}/>)}
          {loadError&&<div className="feedback">Saved narration could not be loaded. <button className="text-button" onClick={refresh}>Try again</button></div>}
          {alert&&<p className="feedback" role="status">{alert}</p>}
        </article>
      </section>
      <div className="turns">
        <a href={previousPage ? pageUrl(previousPage.number) : "#cover"} className="button outline"><Icon name="back" size={17}/>{previousPage ? "Previous page" : "Cover"}</a>
        <div className="page-dots" aria-label="Choose a story page">{pages.map(p=><a key={p.number} href={pageUrl(p.number)} aria-current={p.number===page?"page":undefined} aria-label={"Page "+p.number}><span/></a>)}</div>
        <a href={nextPage ? pageUrl(nextPage.number) : "#pages"} className="button green">{nextPage ? "Next page" : "Book contents"}<Icon name={nextPage ? "next" : "pages"} size={17}/></a>
      </div>
      {studio&&<p className="progress-note">{pages.filter(p => tracks[p.number]).length} of {pages.length} pages recorded</p>}
      <dialog ref={illustration} className="lightbox" onClose={()=>setEnlarged(false)} onClick={e=>{if(e.target===illustration.current)illustration.current.close();}}>
        <div><LivingPicture scene={scene.art} alt={scene.alt} characterScene={enlarged && !studio} active={motion.enabled && enlarged && !studio}/>{enlarged && !studio && hasCharacterFilm(scene.art) && <MotionButton {...motion}/>}<button aria-label="Close illustration" onClick={()=>illustration.current?.close()}><Icon name="close"/></button></div></dialog>
    </>}
    </main>
    <footer className="shell"><span><Icon name="book" size={16}/>Sereen’s Bookshelf</span><span><img src="/art/sk.svg" alt="" width="24" height="24"/> Sereen Khatib</span></footer>
    {locked&&alert&&<div className="live-alert" role="status">{alert}</div>}
  </div>;
}
