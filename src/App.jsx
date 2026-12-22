import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Aperture, ArrowDownToLine, AudioWaveform, BadgeCheck, BarChart3, Boxes,
  ChevronDown, ChevronsLeft, CircleHelp, Clapperboard, Cpu, Download, FileVideo,
  Film, FolderOpen, Gauge, HardDrive, History, Home, Layers3, Menu, MonitorPlay,
  Moon, MoreHorizontal, Play, Plus, Rocket, Settings, SlidersHorizontal, Sparkles,
  Square, WandSparkles, X, Zap, RefreshCw, Trash2, DownloadCloud, CheckCircle2
} from "lucide-react";

const nav = [
  { title:"WORKSPACE", items:[["Home",Home],["Video Enhancer",WandSparkles],["Frame Interpolation",AudioWaveform],["Video Restoration",Aperture],["Batch Processing",Layers3]] },
  { title:"AI LIBRARY", items:[["AI Models",Boxes],["Model Manager",Download],["Presets",SlidersHorizontal]] },
  { title:"MANAGEMENT", items:[["Processing Queue",Activity],["Export History",History],["Settings",Settings]] }
];
const models = [
  {name:"Proteus · Fine Detail",type:"GENERAL ENHANCEMENT",desc:"Fine-tune detail recovery, sharpening and compression cleanup.",quality:"Ultra",speed:"Balanced",vram:"6 GB",tag:"POPULAR"},
  {name:"Iris · Face Recovery",type:"FACE RESTORATION",desc:"Face-focused restoration workflow. Neural face recovery is not yet installed.",quality:"Ultra",speed:"Moderate",vram:"8 GB",tag:"PORTRAIT"},
  {name:"Artemis · Low Quality",type:"GENERAL ENHANCEMENT",desc:"A cleanup profile for heavily compressed and low-resolution clips.",quality:"High",speed:"Fast",vram:"4 GB",tag:"CLEANUP"},
  {name:"Gaia · High Quality",type:"GENERAL ENHANCEMENT",desc:"Conservative upscale profile for cleaner, high-quality sources.",quality:"Ultra",speed:"Slow",vram:"8 GB",tag:"QUALITY"},
  {name:"Nyx · Denoise",type:"VIDEO DENOISING",desc:"Prioritizes noise reduction while retaining natural texture.",quality:"High",speed:"Fast",vram:"4 GB",tag:"DENOISE"},
  {name:"Real-ESRGAN · General",type:"AI UPSCALING",desc:"Open-source super-resolution model option; model runtime and weights must be installed separately.",quality:"Ultra",speed:"Moderate",vram:"4–8 GB",tag:"OPEN SOURCE"},
  {name:"Real-ESRGAN · AnimeVideo",type:"ANIME ENHANCEMENT",desc:"Anime-oriented restoration model option for line art and flat colors.",quality:"Ultra",speed:"Moderate",vram:"4–8 GB",tag:"ANIME"},
  {name:"Waifu2x · Anime Clean",type:"ANIME ENHANCEMENT",desc:"Anime image/video cleanup workflow with noise reduction and upscaling.",quality:"High",speed:"Moderate",vram:"2–4 GB",tag:"ANIME"},
  {name:"Anime4K · Anime Upscale",type:"ANIME ENHANCEMENT",desc:"Lightweight anime upscaling and line enhancement option.",quality:"High",speed:"Very fast",vram:"2 GB",tag:"REAL-TIME"},
  {name:"SwinIR · Image Restore",type:"IMAGE RESTORATION",desc:"Transformer-based restoration model option for detail and texture recovery.",quality:"Ultra",speed:"Slow",vram:"6–8 GB",tag:"RESTORE"},
  {name:"HAT · Detail Recovery",type:"IMAGE RESTORATION",desc:"High-quality transformer upscaling option for fine texture reconstruction.",quality:"Ultra",speed:"Slow",vram:"8+ GB",tag:"DETAIL"},
  {name:"SCUNet · Clean Noise",type:"VIDEO DENOISING",desc:"Deep-learning denoise model option for grain and compression noise.",quality:"High",speed:"Moderate",vram:"4–6 GB",tag:"DENOISE"},
  {name:"RIFE · Frame Interpolation",type:"FRAME INTERPOLATION",desc:"AI frame interpolation option for generating smoother motion.",quality:"High",speed:"Fast",vram:"4–6 GB",tag:"MOTION"},
  {name:"BasicVSR++ · Video Restore",type:"VIDEO RESTORATION",desc:"Video restoration model option designed to use information across frames.",quality:"Ultra",speed:"Slow",vram:"8+ GB",tag:"TEMPORAL"},
  {name:"Real-CUGAN · Anime Restore",type:"ANIME ENHANCEMENT",desc:"Anime upscaling model option with denoise strengths for different sources.",quality:"High",speed:"Moderate",vram:"4 GB",tag:"ANIME"}
]
const fmt = n => n ? `${n}` : "—";

export default function App(){
  const [page,setPage] = useState("Home");
  const [collapsed,setCollapsed] = useState(false);
  const [file,setFile] = useState("");
  const [meta,setMeta] = useState(null);
  const [model,setModel] = useState("Proteus · Fine Detail");
  const [scale,setScale] = useState(2);
  const [denoise,setDenoise] = useState(0);
  const [sharpen,setSharpen] = useState(20);
  const [deblur,setDeblur] = useState(-30);
  const [fixCompression,setFixCompression] = useState(100);
  const [improveDetail,setImproveDetail] = useState(40);
  const [dehalo,setDehalo] = useState(30);
  const [brightness,setBrightness] = useState(0);
  const [contrast,setContrast] = useState(1.05);
  const [saturation,setSaturation] = useState(1.05);
  const [deblock,setDeblock] = useState(0);
  const [deband,setDeband] = useState(0);
  const [detail,setDetail] = useState(18);
  const [gamma,setGamma] = useState(1.0);
  const [grain,setGrain] = useState(0);
  const [chroma,setChroma] = useState(8);
  const [quality,setQuality] = useState(18);
  const [fps,setFps] = useState("source");
  const [advanced,setAdvanced] = useState(true);
  const [busy,setBusy] = useState(false);
  const [progress,setProgress] = useState("");
  const [notice,setNotice] = useState("");
  const [filter,setFilter] = useState("ALL MODELS");
  const [compare,setCompare] = useState("split");
  const [queue,setQueue] = useState([]);
  const videoRef = useRef(null);
  const [duration,setDuration] = useState(0);
  const [time,setTime] = useState(0);
  const [updateFeed,setUpdateFeed] = useState("");
  const [autoUpdate,setAutoUpdate] = useState(true);
  const [updateInfo,setUpdateInfo] = useState({state:"loading",message:"Loading update settings…"});
  const [updateBusy,setUpdateBusy] = useState(false);
  useEffect(()=>{
    window.aboba?.updateStatus?.().then(s=>{setUpdateInfo(s || {state:"not-configured",message:"No update server configured."});setUpdateFeed(s?.feedUrl || "");setAutoUpdate(s?.autoUpdate !== false)});
    return window.aboba?.onUpdateStatus?.(s=>{setUpdateInfo(s);if(typeof s?.autoUpdate==="boolean")setAutoUpdate(s.autoUpdate);if(typeof s?.feedUrl==="string")setUpdateFeed(s.feedUrl)});
  },[]);
  const saveUpdateFeed = async () => {
    const r = await window.aboba?.setUpdateFeed?.(updateFeed);
    setNotice(r?.ok ? "Update server saved" : (r?.error || "Could not save update server"));
    if(r?.status) setUpdateInfo(r.status);
  };
  const toggleAutoUpdate = async (v) => {
    setAutoUpdate(v);
    const r = await window.aboba?.setAutoUpdate?.(v);
    setNotice(r?.ok ? (v ? "Automatic updates ON" : "Automatic updates OFF") : "Could not change auto-update setting");
  };
  const uninstallApp = async () => {
    const r = await window.aboba?.uninstallApp?.();
    if(r?.ok) setNotice("Deleting ABOBA ENHANCER…");
  };
  const checkUpdates = async () => {
    setUpdateBusy(true);
    const r = await window.aboba?.checkUpdates?.();
    setUpdateBusy(false);
    if(!r?.ok) setNotice(r?.error || "Update check failed");
  };

  useEffect(()=> window.aboba?.onProgress?.(p=>setProgress(p.message || "Processing…")),[]);
  useEffect(()=>{
    const onKeyDown = e => {
      const typing = e.target?.matches?.("input, textarea, select, [contenteditable=true]");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==="o") { e.preventDefault(); openFile(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { if(!typing){e.preventDefault(); enhance();} }
      else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase()==="r") { if(!typing){e.preventDefault(); applyPreset("Balanced");} }
    };
    window.addEventListener("keydown",onKeyDown);
    return ()=>window.removeEventListener("keydown",onKeyDown);
  });
  const applyPreset = name => {
    const presets = {
      Balanced:{scale:2,denoise:18,deblur:15,sharpen:20,detail:40,deblock:55,dehalo:20,deband:8,chroma:8,contrast:1.05,saturation:1.05,quality:18},
      Clean:{scale:2,denoise:35,deblur:-35,sharpen:8,detail:22,deblock:85,dehalo:45,deband:35,chroma:24,contrast:1.02,saturation:1,quality:17},
      Detail:{scale:2,denoise:8,deblur:35,sharpen:42,detail:65,deblock:20,dehalo:12,deband:5,chroma:6,contrast:1.08,saturation:1.06,quality:16},
      Anime:{scale:2,denoise:22,deblur:25,sharpen:32,detail:55,deblock:45,dehalo:25,deband:28,chroma:12,contrast:1.08,saturation:1.12,quality:16}
    };
    const v=presets[name]; if(!v)return;
    setScale(v.scale);setDenoise(v.denoise);setDeblur(v.deblur);setDetail(v.detail);setImproveDetail(v.detail);setSharpen(v.sharpen ?? v.detail);setDeblock(v.deblock);setFixCompression(v.deblock);setDehalo(v.dehalo ?? 20);setDeband(v.deband);setChroma(v.chroma);setContrast(v.contrast);setSaturation(v.saturation);setQuality(v.quality);setNotice(`${name} enhancement preset applied`);
  };
  useEffect(()=>{ if(notice){const t=setTimeout(()=>setNotice(""),3500);return()=>clearTimeout(t)}},[notice]);
  const openFile = async () => {
    const f = await window.aboba?.openVideo?.();
    if(!f) return;
    setFile(f);
    const m = await window.aboba?.probe?.(f);
    setMeta(m);
    setPage("Video Enhancer");
    setNotice(m?.error || "Video loaded successfully");
  };
  const enhance = async () => {
    if(!file) return openFile();
    const out = await window.aboba?.saveVideo?.("aboba-enhanced.mp4");
    if(!out) return;
    setBusy(true); setProgress("Starting FFmpeg…");
    const result = await window.aboba?.enhance?.({input:file,output:out,scale,denoise,sharpen,deblur,brightness,contrast,saturation,deblock,deband,detail,gamma,grain,chroma,quality,fps,fixCompression,improveDetail,dehalo,antiAliasDeblur:deblur,reduceNoise:denoise});
    setBusy(false);
    if(result?.ok){setNotice("Enhancement complete · Export saved");setQueue(q=>[{name:out.split(/[\\/]/).pop(),status:"Completed",path:out},...q]);}
    else setNotice(result?.error || "Enhancement failed");
  };
  const resolution = meta?.width ? `${meta.width} × ${meta.height}` : "No source loaded";
  const filtered = models.filter(m=>filter==="ALL MODELS" || m.type.includes(filter));
  const title = page === "Home" ? "Your creative workspace" : page;
  const pathName = file ? file.split(/[\\/]/).pop() : "No video selected";
  const preview = file ? file.replace(/\\/g,"/") : "";
  return <div className="app-shell">
    <header className="titlebar">
      <div className="brand-mini"><div className="brand-mark"><Aperture size={17}/></div><span>ABOBA <b>ENHANCER</b></span><i>STUDIO</i></div>
      <div className="titlebar-center"><span className="live-dot"/> LOCAL WORKSPACE <span className="title-sep">/</span> {page.toUpperCase()}</div>
      <div className="window-actions"><button title="Help"><CircleHelp size={15}/></button><button title="Minimize" onClick={()=>window.aboba && window.close()}><span className="minimize"/></button><button title="Close" onClick={()=>window.close()}><X size={15}/></button></div>
    </header>
    <aside className={`sidebar ${collapsed?"is-collapsed":""}`}>
      <div className="side-top"><div className="side-brand"><div className="brand-mark large"><Aperture size={20}/></div>{!collapsed&&<div><strong>ABOBA</strong><small>ENHANCER STUDIO</small></div>}</div><button className="collapse-btn" onClick={()=>setCollapsed(!collapsed)}><ChevronsLeft size={16}/></button></div>
      <button className="new-project" onClick={openFile}><Plus size={16}/>{!collapsed&&" Import video"}{!collapsed&&<span>⌘ O</span>}</button>
      {nav.map(group=><div className="nav-group" key={group.title}><div className="nav-label">{!collapsed&&group.title}</div>{group.items.map(([name,Icon])=><button key={name} title={collapsed?name:""} className={`nav-item ${page===name?"active":""}`} onClick={()=>setPage(name)}><Icon size={17}/>{!collapsed&&<span>{name}</span>}{!collapsed&&page===name&&<span className="nav-active-dot"/>}</button>)}</div>)}
      <div className="sidebar-bottom"><div className="gpu-card"><div className="gpu-icon"><Cpu size={16}/></div>{!collapsed&&<div><b>LOCAL PROCESSING</b><small>FFmpeg engine · Ready</small></div>}<span className="status-dot"/></div><button className="profile" onClick={()=>setPage("Settings")}><div className="avatar">A</div>{!collapsed&&<div><b>Creator workspace</b><small>Local device</small></div>}{!collapsed&&<MoreHorizontal size={17}/>}</button></div>
    </aside>
    <main className={`main ${collapsed?"expanded":""}`}>
      <div className="page-head"><div><div className="eyebrow"><span className="eyebrow-line"/>{page==="Home"?"WELCOME BACK":"ABOBA / WORKSPACE"}</div><h1>{title}</h1><p>{page==="Home"?"A considered space for extraordinary video quality.":"Precision tools for a more beautiful final frame."}</p></div><div className="head-actions"><div className="engine-pill"><span className="status-dot"/> Engine ready</div><button className="icon-btn" onClick={()=>setPage("Settings")}><Settings size={17}/></button></div></div>
      {page==="Home" && <div className="home-content">
        <section className="hero"><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/><div className="hero-content"><div className="hero-kicker"><Sparkles size={13}/> THE NEXT FRAME, REIMAGINED</div><h2>Make every frame<br/><em>feel extraordinary.</em></h2><p>Bring clarity, detail and life back to your footage with a focused enhancement workflow.</p><div className="hero-buttons"><button className="primary-btn" onClick={openFile}><Plus size={17}/> Start enhancing <span>↗</span></button><button className="ghost-btn" onClick={()=>setPage("AI Models")}>Explore AI library <ArrowDownToLine size={15}/></button></div></div><div className="hero-art"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-core"><Aperture size={76} strokeWidth={0.8}/></div><div className="art-label label-a"><span/> DETAIL RECOVERY <b>+240%</b></div><div className="art-label label-b">AI ENGINE <b>READY</b></div><div className="art-cross">✳</div></div><div className="hero-foot"><span>01 — RESTORE</span><span>02 — RECONSTRUCT</span><span>03 — REVEAL</span></div></section>
        <div className="section-row"><div><div className="eyebrow">YOUR WORKFLOW</div><h3>Quick actions</h3></div><span className="muted">Choose where to begin</span></div>
        <div className="quick-grid">{[["Upscale video","Increase resolution with refined detail",WandSparkles,"Video Enhancer"],["Restore quality","Clean compression and visual noise",Aperture,"Video Restoration"],["Enhance anime","Preserve crisp lines and rich color",Sparkles,"Video Enhancer"],["Frame interpolation","Create smoother motion",AudioWaveform,"Frame Interpolation"]].map(([t,d,I,p],i)=><button className="quick-card" key={t} onClick={()=>{setPage(p);if(!file)openFile()}}><div className={`quick-icon q${i}`}><I size={19}/></div><div><b>{t}</b><small>{d}</small></div><span className="card-arrow">↗</span></button>)}</div>
        <div className="lower-grid"><section className="panel recent-panel"><div className="panel-head"><div><div className="eyebrow">YOUR FILES</div><h3>Recent projects</h3></div><button className="text-btn" onClick={()=>setPage("Export History")}>View history ↗</button></div>{queue.length===0?<div className="empty-state"><div className="empty-icon"><Film size={20}/></div><b>Your next great result starts here.</b><span>Imported and exported videos will appear here.</span><button className="subtle-btn" onClick={openFile}><FolderOpen size={14}/> Import a video</button></div>:queue.slice(0,3).map((q,i)=><div className="recent-item" key={i}><div className="file-thumb"><FileVideo size={20}/></div><div className="recent-info"><b>{q.name}</b><small>{q.path}</small></div><span className="complete-tag"><BadgeCheck size={13}/> {q.status}</span></div>)}</section>
        <section className="panel spotlight"><div className="panel-head"><div><div className="eyebrow">EDITOR'S PICK</div><h3>Model spotlight</h3></div><button className="round-arrow" onClick={()=>setPage("AI Models")}>↗</button></div><div className="model-feature"><div className="model-visual"><div className="model-visual-grid"/><Aperture size={43}/><span>01 / DETAIL</span></div><div className="model-feature-info"><div className="tag">GENERAL · DETAIL</div><b>Proteus</b><p>Fine control over texture, edges and compression recovery.</p><button className="text-btn" onClick={()=>setPage("AI Models")}>Explore model <span>↗</span></button></div></div></section></div>
      </div>}
      {page==="Video Enhancer" && <div className="workspace">
        <section className="preview-column"><div className="panel preview-panel"><div className="preview-top"><div><span className="eyebrow">SOURCE PREVIEW</span><b>{pathName}</b></div><div className="segmented"><button className={compare==="split"?"selected":""} onClick={()=>setCompare("split")}>Split</button><button className={compare==="source"?"selected":""} onClick={()=>setCompare("source")}>Source</button></div></div><div className="video-stage">{file?<video ref={videoRef} src={preview.startsWith("/")?"file://"+preview:"file:///"+preview} controls onLoadedMetadata={e=>setDuration(e.target.duration)} onTimeUpdate={e=>setTime(e.target.currentTime)} />:<div className="drop-zone"><div className="drop-icon"><MonitorPlay size={30}/></div><b>Bring your footage into focus.</b><span>Import a video to preview and enhance it.</span><button className="primary-btn" onClick={openFile}><FolderOpen size={16}/> Choose video</button><small>MP4 · MOV · MKV · AVI · WEBM · Ctrl + O</small></div>}{file&&<div className="preview-badge"><span/> SOURCE FOOTAGE</div>}</div><div className="preview-controls"><span>{fmt(Math.floor(time/60)).padStart(2,"0")}:{fmt(Math.floor(time%60)).padStart(2,"0")}</span><div className="timeline"><div className="timeline-fill" style={{width:duration?`${time/duration*100}%`:"0%"}}/></div><span>{fmt(Math.floor(duration/60)).padStart(2,"0")}:{fmt(Math.floor(duration%60)).padStart(2,"0")}</span><button className="icon-btn tiny" onClick={()=>videoRef.current?.requestFullscreen?.()}><MonitorPlay size={14}/></button></div></div>
        <div className="source-meta"><div><span>INPUT RESOLUTION</span><b>{resolution}</b></div><div><span>VIDEO CODEC</span><b>{meta?.codec_name?.toUpperCase()||"—"}</b></div><div><span>FRAME RATE</span><b>{meta?.r_frame_rate||"—"}</b></div><div><span>ENGINE</span><b>FFmpeg · CPU</b></div></div>
        </section>
        <aside className="settings-panel"><div className="settings-head"><div><span className="eyebrow">AI VIDEO ENHANCEMENT WORKFLOW</span><h3>Enhancement</h3></div><button className="icon-btn tiny"><MoreHorizontal size={16}/></button></div><label className="field-label">AI MODEL <span className="info">ⓘ</span></label><div className="model-select-wrap"><select value={model} onChange={e=>setModel(e.target.value)}>{models.map(m=><option key={m.name}>{m.name}</option>)}</select><ChevronDown size={15}/></div><div className="model-note"><Sparkles size={14}/><span>Topaz-inspired controls: denoise, deblur, detail recovery, deblock, deband and upscale. This build currently applies classical FFmpeg filters; neural AI model inference is not yet connected.</span></div><div className="preset-block"><div className="control-title"><b>Quick presets</b><span>TOPAZ-STYLE CONTROLS</span></div><div className="scale-options">{["Balanced","Clean","Detail","Anime"].map(n=><button key={n} onClick={()=>applyPreset(n)}>{n}</button>)}</div><small className="hint">One-click starting points. Fine-tune every slider below.</small></div><div className="control-block"><div className="control-title"><b>Output scale</b><span className="value-chip">{scale}×</span></div><div className="scale-options">{[["Original",1],["2×",2],["3×",3],["4×",4]].map(([label,n])=><button key={label} className={scale===n?"chosen":""} onClick={()=>setScale(n)}>{label}</button>)}</div><small className="hint">{scale===1?"Keep source resolution · no upscaling":`Lanczos resampling · ${meta?.width?`${meta.width*scale} × ${meta.height*scale}`:"Load a source to calculate output"}`}</small></div><div className="divider"/><div className="reference-controls"><div className="reference-controls-head"><b>Fine-tune enhancement</b><span>TOPAZ-STYLE SETTINGS</span></div>
          <div className="control-block"><div className="control-title"><b>Fix compression</b><span>{fixCompression}</span></div><input type="range" min="0" max="100" value={fixCompression} onChange={e=>{setFixCompression(+e.target.value);setDeblock(+e.target.value)}}/><div className="range-labels"><span>Off</span><span>Maximum cleanup</span></div></div>
          <div className="control-block"><div className="control-title"><b>Improve detail</b><span>{improveDetail}</span></div><input type="range" min="0" max="100" value={improveDetail} onChange={e=>{setImproveDetail(+e.target.value);setDetail(+e.target.value)}}/><div className="range-labels"><span>Natural</span><span>More detail</span></div></div>
          <div className="control-block"><div className="control-title"><b>Sharpen</b><span>{sharpen}</span></div><input type="range" min="0" max="100" value={sharpen} onChange={e=>setSharpen(+e.target.value)}/><div className="range-labels"><span>Soft</span><span>Crisp</span></div></div>
          <div className="control-block"><div className="control-title"><b>Reduce noise</b><span>{denoise}</span></div><input type="range" min="0" max="100" value={denoise} onChange={e=>setDenoise(+e.target.value)}/><div className="range-labels"><span>Off</span><span>Strong denoise</span></div></div>
          <div className="control-block"><div className="control-title"><b>Dehalo</b><span>{dehalo}</span></div><input type="range" min="0" max="100" value={dehalo} onChange={e=>setDehalo(+e.target.value)}/><div className="range-labels"><span>Off</span><span>Reduce edge halos</span></div></div>
          <div className="control-block"><div className="control-title"><b>Anti-alias / deblur</b><span>{deblur}</span></div><input type="range" min="-100" max="100" value={deblur} onChange={e=>setDeblur(+e.target.value)}/><div className="range-labels"><span>Anti-alias</span><span>Deblur</span></div></div></div>
          <button className="advanced-toggle" onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={15}/> Advanced adjustments <ChevronDown size={15} className={advanced?"rotated":""}/></button>{advanced&&<div className="advanced-controls"><div className="control-block"><div className="control-title"><b>Deband</b><span>{deband}%</span></div><input type="range" min="0" max="100" value={deband} onChange={e=>setDeband(+e.target.value)}/><div className="range-labels"><span>Off</span><span>Smooth gradients</span></div></div><div className="control-block"><div className="control-title"><b>Chroma noise reduction</b><span>{chroma}%</span></div><input type="range" min="0" max="40" value={chroma} onChange={e=>setChroma(+e.target.value)}/></div><div className="control-block"><div className="control-title"><b>Gamma</b><span>{gamma.toFixed(2)}</span></div><input type="range" min="0.6" max="1.6" step="0.01" value={gamma} onChange={e=>setGamma(+e.target.value)}/></div><div className="control-block"><div className="control-title"><b>Brightness</b><span>{brightness.toFixed(2)}</span></div><input type="range" min="-0.2" max="0.2" step="0.01" value={brightness} onChange={e=>setBrightness(+e.target.value)}/></div><div className="control-block"><div className="control-title"><b>Contrast</b><span>{contrast.toFixed(2)}</span></div><input type="range" min="0.7" max="1.5" step="0.01" value={contrast} onChange={e=>setContrast(+e.target.value)}/></div><div className="control-block"><div className="control-title"><b>Saturation</b><span>{saturation.toFixed(2)}</span></div><input type="range" min="0" max="1.8" step="0.01" value={saturation} onChange={e=>setSaturation(+e.target.value)}/></div><div className="control-block"><div className="control-title"><b>Film grain</b><span>{grain}%</span></div><input type="range" min="0" max="30" value={grain} onChange={e=>setGrain(+e.target.value)}/></div><div className="control-block"><div className="control-title"><b>Output quality (CRF)</b><span>{quality<=14?"Very high":quality<=20?"High":quality<=25?"Balanced":"Smaller file"} · {quality}</span></div><input type="range" min="12" max="30" value={quality} onChange={e=>setQuality(+e.target.value)}/><div className="range-labels"><span>Best quality / larger</span><span>Smaller file</span></div></div><div className="control-block"><div className="control-title"><b>Frame rate</b></div><select className="advanced-select" value={fps} onChange={e=>setFps(e.target.value)}><option value="source">Keep source FPS</option><option value="30">30 FPS</option><option value="60">60 FPS (duplicate/blend-free conversion)</option></select></div></div>}<div className="settings-bottom"><div className="export-summary"><div><span>OUTPUT</span><b>{scale===1?"Original resolution":`${scale}× upscale`} · H.264 MP4 · CRF {quality}</b></div><span className="ready-label"><i/> READY</span></div><button className="primary-btn enhance-btn" disabled={busy} onClick={enhance}>{busy?<><span className="spinner"/> Processing…</>:<><Zap size={17}/> Enhance video <span>↗</span></>}</button>{busy&&<div className="processing-line">{progress}</div>}<div className="shortcut-hint">Shortcuts: <kbd>Ctrl</kbd> + <kbd>O</kbd> Import · <kbd>Ctrl</kbd> + <kbd>Enter</kbd> Enhance · <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>R</kbd> Balanced preset</div></div></aside>
      </div>}
      {page==="AI Models" && <div className="library-page"><div className="library-intro"><div><h2>Find your <em>visual edge.</em></h2><p>A curated library of enhancement workflows for different kinds of footage.</p></div><div className="library-count"><b>{String(models.length).padStart(2,"0")}</b><span>MODEL OPTIONS</span></div></div><div className="filter-row">{["ALL MODELS","GENERAL ENHANCEMENT","ANIME ENHANCEMENT","FACE RESTORATION","VIDEO DENOISING","AI UPSCALING","IMAGE RESTORATION","FRAME INTERPOLATION","VIDEO RESTORATION"].map(f=><button key={f} className={filter===f?"filter-active":""} onClick={()=>setFilter(f)}>{f}</button>)}</div><div className="models-grid">{filtered.map((m,i)=><div className="model-card" key={m.name}><div className={`model-card-art art-${i%5}`}><div className="art-lines"/><Aperture size={38}/><span>AB / {String(i+1).padStart(2,"0")}</span><i>{m.tag}</i></div><div className="model-card-body"><div className="eyebrow">{m.type}</div><h3>{m.name}</h3><p>{m.desc}</p><div className="model-stats"><div><span>QUALITY</span><b>{m.quality}</b></div><div><span>SPEED</span><b>{m.speed}</b></div><div><span>VRAM</span><b>{m.vram}</b></div></div><button className="model-use" onClick={()=>{setModel(m.name);setPage("Video Enhancer");setNotice(`${m.name} selected as workflow profile`)}}>Select workflow <span>↗</span></button></div></div>)}</div><div className="notice-box"><CircleHelp size={17}/><div><b>About model availability</b><p>This library lists model options and processing profiles. The current build does not ship neural-network weights or run these AI models yet. Current exports use the FFmpeg enhancement pipeline. Proteus and Iris are proprietary Topaz models and are not included or impersonated.</p></div></div></div>}
      {page==="Settings" && <div className="settings-page"><div className="settings-nav">{["General","Appearance","GPU Acceleration","AI Models","Performance","Storage","Export","Updates"].map((x,i)=><button key={x} className={i===0?"active":""}><span>{["◈","◐","◉","◇","⌁","▤","⇧","↻"][i]}</span>{x}</button>)}</div><div className="settings-content"><div className="eyebrow">PREFERENCES</div><h2>General settings</h2><p>Fine-tune your ABOBA workspace.</p><div className="setting-row"><div><b>Launch at startup</b><small>Open ABOBA ENHANCER when Windows starts.</small></div><span className="disabled-toggle">OFF</span></div><div className="setting-row"><div><b>Hardware acceleration</b><small>GPU processing is not yet connected in this starter build.</small></div><span className="setting-state">NOT CONFIGURED</span></div><div className="setting-row"><div><b>Application theme</b><small>Use the signature dark studio appearance.</small></div><span className="setting-state">OBSIDIAN</span></div><div className="notice-box"><CircleHelp size={17}/><div><b>Local processing</b><p>Video filtering uses the local FFmpeg pipeline. AI model entries are integration targets until their runtimes and weights are installed. No footage is uploaded to a cloud service.</p></div></div><div className="update-card"><div className="update-card-head"><div><div className="eyebrow">ABOBA UPDATE CENTER</div><h3>Automatic updates.</h3></div><RefreshCw size={19}/></div><p className="update-message">{updateInfo.message}</p><div className="setting-row"><div><b>Auto-update</b><small>Check on startup and every 30 minutes, download and install on restart.</small></div><button className={autoUpdate?"primary-btn":"ghost-btn"} onClick={()=>toggleAutoUpdate(!autoUpdate)}>{autoUpdate?"ON":"OFF"}</button></div><label className="field-label">UPDATE SERVER URL</label><input className="update-url-input" value={updateFeed} onChange={e=>setUpdateFeed(e.target.value)} placeholder="https://your-site.com/aboba/"/><small className="hint">Publisher feed. Updates download and install automatically inside ABOBA — no project ZIP needed.</small><div className="update-actions"><button className="ghost-btn" onClick={saveUpdateFeed}>Save server</button><button className="primary-btn" onClick={checkUpdates} disabled={updateBusy}><RefreshCw size={15}/>{updateBusy?"Checking…":"Check for updates"}</button></div>{updateInfo.state==="available"&&<button className="primary-btn update-full" onClick={async()=>{const r=await window.aboba?.downloadUpdate?.();if(!r?.ok)setNotice(r?.error||"Download failed")}}><DownloadCloud size={16}/> Download update</button>}{updateInfo.state==="downloaded"&&<button className="primary-btn update-full" onClick={()=>window.aboba?.installUpdate?.()}><CheckCircle2 size={16}/> Restart and install update</button>}<div className="delete-zone"><div><b>Delete ABOBA ENHANCER</b><small>Remove the app, its data, and desktop shortcuts from this PC.</small></div><button className="danger-btn" onClick={uninstallApp}><Trash2 size={15}/> Delete app</button></div></div></div></div>}
      {page!=="Home"&&page!=="Video Enhancer"&&page!=="AI Models"&&page!=="Settings"&&<div className="coming-panel"><div className="coming-icon"><Layers3 size={28}/></div><h2>{page}</h2><p>This workspace is part of the ABOBA roadmap. The navigation is active; its dedicated processing workflow still needs implementation.</p><button className="primary-btn" onClick={()=>setPage("Video Enhancer")}>Open video enhancer ↗</button></div>}
      <footer className="statusbar"><div><span className="status-dot"/> SYSTEM OPERATIONAL <span className="status-sep">·</span> LOCAL MODE</div><div><span>ABOBA ENHANCER</span><span className="status-sep">·</span><span>BUILD 0.3.9</span></div></footer>
    </main>
    {notice&&<div className="toast"><BadgeCheck size={16}/>{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
  </div>;
}
