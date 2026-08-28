import { useEffect, useRef, useState } from 'react';
import { whiteboardApi } from '../services/api';

const colors=['#111827','#2563eb','#10b981','#f59e0b','#ef4444','#ec4899'];
const tools=[
  ['pen','✏️','قلم'],['highlighter','🖍️','تحديد'],['laser','🔴','مؤشر ليزر'],['eraser','⌫','ممحاة'],
  ['line','╱','خط'],['arrow','➜','سهم'],['rect','▭','مستطيل'],['circle','○','دائرة'],['text','T','نص']
];

export default function InteractiveBoard({compact=false,host=false,sessionId=null,readOnly=false}){
  const canvasRef=useRef(null), fileRef=useRef(null), drawing=useRef(false), start=useRef({x:0,y:0}), snapshot=useRef(null);
  const undoStack=useRef([]), redoStack=useRef([]), saveTimer=useRef(null), backendSaveTimer=useRef(null);
  const [tool,setTool]=useState('pen'),[color,setColor]=useState('#2563eb'),[width,setWidth]=useState(4),[bg,setBg]=useState('grid');
  const [notes,setNotes]=useState([]),[cover,setCover]=useState(false),[timer,setTimer]=useState(null),[seconds,setSeconds]=useState(300),[rewards,setRewards]=useState(12),[games,setGames]=useState(false);
  const [pages,setPages]=useState([{id:1,title:'صفحة 1',data:null,notes:[]}]),[activePage,setActivePage]=useState(0),[zoom,setZoom]=useState(100),[laser,setLaser]=useState(null);
  const [saved,setSaved]=useState(true),[permissions,setPermissions]=useState({draw:true,type:true,move:false,erase:false}),[showPermissions,setShowPermissions]=useState(false);
  const [layer,setLayer]=useState('teacher');

  useEffect(()=>{if(timer===null)return;const id=setInterval(()=>setSeconds(s=>{if(s<=1){clearInterval(id);return 0}return s-1}),1000);return()=>clearInterval(id)},[timer]);
  useEffect(()=>()=>{clearTimeout(saveTimer.current);clearTimeout(backendSaveTimer.current)},[]);
  useEffect(()=>{
    if(!sessionId)return;
    whiteboardApi.get(sessionId).then(({snapshot})=>{
      const loaded=Array.isArray(snapshot?.pages)&&snapshot.pages.length?snapshot.pages:[{id:1,title:'صفحة 1',data:null,notes:[]}];
      const active=Math.min(Number(snapshot?.activePage||0),loaded.length-1);
      setPages(loaded);setActivePage(active);setNotes(loaded[active]?.notes||[]);setTimeout(()=>loadData(loaded[active]?.data||null),0);setSaved(true);
    }).catch(()=>{});
  },[sessionId]);
  useEffect(()=>{
    if(!sessionId)return;
    clearTimeout(backendSaveTimer.current);setSaved(false);
    backendSaveTimer.current=setTimeout(()=>{whiteboardApi.save(sessionId,{pages,activePage}).then(()=>setSaved(true)).catch(()=>setSaved(false))},1400);
    return()=>clearTimeout(backendSaveTimer.current);
  },[pages,activePage,sessionId]);

  const canvas=()=>canvasRef.current;
  const currentData=()=>canvas()?.toDataURL('image/png')||null;
  const point=e=>{const c=canvas(),r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};
  const styleCtx=ctx=>{ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=tool==='highlighter'?Math.max(width*3,12):width;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.globalAlpha=tool==='highlighter'?.28:1;ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over'};
  const loadData=(data)=>{const c=canvas();if(!c)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);if(!data)return;const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,c.width,c.height);img.src=data};
  const markSaved=()=>{setSaved(false);if(!sessionId){clearTimeout(saveTimer.current);saveTimer.current=setTimeout(()=>setSaved(true),900)}};
  const persistPage=(data=currentData())=>setPages(p=>p.map((x,i)=>i===activePage?{...x,data,notes}:x));
  const remember=()=>{undoStack.current.push(currentData());if(undoStack.current.length>40)undoStack.current.shift();redoStack.current=[]};

  const down=e=>{
    if(readOnly)return;
    const p=point(e);
    if(tool==='laser'){setLaser(p);return}
    if(tool==='text'){
      const text=window.prompt('اكتب النص الذي تريد إضافته','شرح جديد');if(!text)return;remember();const ctx=canvas().getContext('2d');ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle=color;ctx.font='bold 28px Cairo, Arial';ctx.fillText(text,p.x,p.y);persistPage();markSaved();return;
    }
    remember();drawing.current=true;const c=canvas(),ctx=c.getContext('2d');start.current=p;snapshot.current=ctx.getImageData(0,0,c.width,c.height);styleCtx(ctx);ctx.beginPath();ctx.moveTo(p.x,p.y);c.setPointerCapture?.(e.pointerId)
  };
  const move=e=>{
    const p=point(e);if(tool==='laser'){setLaser(p);return}if(!drawing.current)return;
    const c=canvas(),ctx=c.getContext('2d');styleCtx(ctx);
    if(['pen','highlighter','eraser'].includes(tool)){ctx.lineTo(p.x,p.y);ctx.stroke();return}
    ctx.putImageData(snapshot.current,0,0);styleCtx(ctx);ctx.beginPath();
    if(tool==='line'){ctx.moveTo(start.current.x,start.current.y);ctx.lineTo(p.x,p.y)}
    if(tool==='arrow'){ctx.moveTo(start.current.x,start.current.y);ctx.lineTo(p.x,p.y);const a=Math.atan2(p.y-start.current.y,p.x-start.current.x),h=18;ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-h*Math.cos(a-Math.PI/6),p.y-h*Math.sin(a-Math.PI/6));ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-h*Math.cos(a+Math.PI/6),p.y-h*Math.sin(a+Math.PI/6))}
    if(tool==='rect')ctx.rect(start.current.x,start.current.y,p.x-start.current.x,p.y-start.current.y);
    if(tool==='circle'){const rx=Math.abs(p.x-start.current.x)/2,ry=Math.abs(p.y-start.current.y)/2,cx=(p.x+start.current.x)/2,cy=(p.y+start.current.y)/2;ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2)}
    ctx.stroke()
  };
  const up=()=>{if(tool==='laser'){setLaser(null);return}if(!drawing.current)return;drawing.current=false;const ctx=canvas()?.getContext('2d');if(ctx){ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}persistPage();markSaved()};

  const undo=()=>{if(readOnly)return;if(!undoStack.current.length)return;const now=currentData(),prev=undoStack.current.pop();redoStack.current.push(now);loadData(prev);setTimeout(()=>persistPage(prev),0);markSaved()};
  const redo=()=>{if(readOnly)return;if(!redoStack.current.length)return;const now=currentData(),next=redoStack.current.pop();undoStack.current.push(now);loadData(next);setTimeout(()=>persistPage(next),0);markSaved()};
  const clear=()=>{if(readOnly)return;remember();const c=canvas();c.getContext('2d').clearRect(0,0,c.width,c.height);setNotes([]);persistPage(null);markSaved()};
  const addMath=()=>{if(readOnly)return;const text=window.prompt('اكتب المعادلة أو النص الرياضي','E = mc²');if(!text)return;remember();const ctx=canvas().getContext('2d');ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle=color;ctx.font='bold 30px Cairo, Arial';ctx.fillText(text,120,120);persistPage();markSaved()};
  const addNote=()=>{if(readOnly)return;const next=[...notes,{id:Date.now(),text:'اكتب ملاحظة...',x:20+(notes.length%4)*170,y:80+Math.floor(notes.length/4)*140}];setNotes(next);setPages(p=>p.map((x,i)=>i===activePage?{...x,notes:next}:x));markSaved()};
  const importImage=e=>{if(readOnly)return;const f=e.target.files?.[0];if(!f)return;const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{remember();const c=canvas(),ctx=c.getContext('2d');const maxW=c.width*.55,maxH=c.height*.55,ratio=Math.min(maxW/img.width,maxH/img.height,1),w=img.width*ratio,h=img.height*ratio;ctx.drawImage(img,(c.width-w)/2,(c.height-h)/2,w,h);URL.revokeObjectURL(url);persistPage();markSaved()};img.src=url;e.target.value=''};
  const exportPng=()=>{const a=document.createElement('a');a.download=`whiteboard-page-${activePage+1}.png`;a.href=currentData();a.click()};
  const addPage=()=>{if(readOnly)return;persistPage();const n=pages.length+1;setPages(p=>[...p,{id:Date.now(),title:`صفحة ${n}`,data:null,notes:[]}]);setActivePage(pages.length);setNotes([]);undoStack.current=[];redoStack.current=[];setTimeout(()=>loadData(null),0)};
  const switchPage=i=>{if(i===activePage)return;persistPage();setActivePage(i);setNotes(pages[i].notes||[]);undoStack.current=[];redoStack.current=[];setTimeout(()=>loadData(pages[i].data),0)};
  const duplicatePage=()=>{if(readOnly)return;const copy={...pages[activePage],id:Date.now(),title:`${pages[activePage].title} نسخة`};setPages(p=>[...p,copy])};
  const deletePage=()=>{if(readOnly)return;if(pages.length===1){clear();return}const next=pages.filter((_,i)=>i!==activePage);const ni=Math.max(0,activePage-1);setPages(next);setActivePage(ni);setNotes(next[ni].notes||[]);setTimeout(()=>loadData(next[ni].data),0)};
  const play=type=>{try{const A=window.AudioContext||window.webkitAudioContext,ac=new A(),o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.type=type==='wrong'?'sawtooth':'sine';o.frequency.value=type==='wrong'?160:type==='clap'?660:523;g.gain.value=.12;o.start();o.stop(ac.currentTime+.22)}catch{}};
  const format=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  return <div className={`interactive-board ${compact?'compact':''} ${readOnly?'readonly':''}`}>
    {readOnly&&<div className="board-readonly-banner">🔒 المدرس لم يسمح بالرسم على السبورة لهذه الحصة.</div>}
    <input ref={fileRef} type="file" accept="image/*" hidden onChange={importImage}/>
    <div className="board-meta-bar">
      <div><b>السبورة الذكية</b><span className={saved?'saved':'saving'}>{saved?'● محفوظ تلقائياً':'● جارِ الحفظ...'}</span></div>
      <div className="board-layer-switch"><span>Layer:</span><select value={layer} onChange={e=>setLayer(e.target.value)}><option value="teacher">Teacher</option><option value="student-ahmed">Ahmed</option><option value="student-sara">Sara</option></select>{host&&<button onClick={()=>setShowPermissions(!showPermissions)}>🔐 صلاحيات الطلاب</button>}</div>
    </div>
    {showPermissions&&host&&<div className="permission-strip">{Object.entries(permissions).map(([k,v])=><label key={k}><input type="checkbox" checked={v} onChange={()=>setPermissions(p=>({...p,[k]:!p[k]}))}/><span>{({draw:'الرسم',type:'الكتابة',move:'تحريك العناصر',erase:'المسح'})[k]}</span></label>)}<button onClick={()=>setShowPermissions(false)}>تم</button></div>}
    <div className="board-toolbar advanced">
      <div className="tool-group">{tools.map(([t,i,l])=><button key={t} className={tool===t?'active':''} title={l} onClick={()=>setTool(t)}>{i}</button>)}</div>
      <div className="tool-group history-tools"><button title="تراجع" onClick={undo}>↶</button><button title="إعادة" onClick={redo}>↷</button></div>
      <div className="tool-group colors">{colors.map(c=><button aria-label={`لون ${c}`} key={c} className={color===c?'active':''} style={{background:c}} onClick={()=>setColor(c)}/>)}<select value={width} onChange={e=>setWidth(Number(e.target.value))}><option value="2">2px</option><option value="4">4px</option><option value="8">8px</option><option value="16">16px</option></select></div>
      <div className="tool-group"><button onClick={addMath}>√x</button><button onClick={addNote}>🗒️</button><button title="إضافة صورة" onClick={()=>fileRef.current?.click()}>🖼️</button><button className={cover?'active':''} onClick={()=>setCover(!cover)}>👁️</button></div>
      <div className="tool-group backgrounds"><button onClick={()=>setBg('grid')}>#</button><button onClick={()=>setBg('lined')}>☰</button><button onClick={()=>setBg('white')}>□</button><button onClick={()=>setBg('dark')}>☾</button></div>
      <div className="tool-group fun"><button onClick={()=>setGames(true)}>🎮 ألعاب</button><button onClick={()=>{setTimer(true);setSeconds(s=>s||300)}}>⏱ {format(seconds)}</button><button onClick={()=>setRewards(r=>r+1)}>⭐ {rewards}</button><button onClick={exportPng}>⇩ PNG</button><button className="danger-tool" onClick={clear}>🗑</button></div>
    </div>
    <div className={`canvas-wrap bg-${bg}`}>
      <div className="canvas-stage" style={{transform:`scale(${zoom/100})`}}>
        <canvas ref={canvasRef} width="1200" height="620" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}/>
        {notes.map(n=><textarea key={n.id} className="sticky-note" style={{right:n.x,top:n.y}} value={n.text} onChange={e=>{const next=notes.map(x=>x.id===n.id?{...x,text:e.target.value}:x);setNotes(next);setPages(p=>p.map((x,i)=>i===activePage?{...x,notes:next}:x));markSaved()}}/>)}
        {laser&&<div className="laser-pointer" style={{left:`${laser.x/12}%`,top:`${laser.y/6.2}%`}}/>}
        {cover&&<div className="cover-curtain" onClick={()=>setCover(false)}><span>👁️‍🗨️</span><b>الإجابة محجوبة</b><small>اضغط للكشف</small></div>}
      </div>
      <div className="soundboard"><b>Soundboard</b><button onClick={()=>play('clap')}>👏</button><button onClick={()=>play('correct')}>✅</button><button onClick={()=>play('wrong')}>❌</button></div>
      {timer!==null&&<div className="timer-widget"><b>{format(seconds)}</b><button onClick={()=>setTimer(null)}>×</button></div>}
    </div>
    <div className="board-pagebar">
      <div className="page-thumbnails">{pages.map((p,i)=><button key={p.id} className={i===activePage?'active':''} onClick={()=>switchPage(i)}><span className="thumb-preview" style={p.data?{backgroundImage:`url(${p.data})`}:{}}/><small>{p.title}</small></button>)}<button className="add-page" onClick={addPage}>＋<small>صفحة</small></button></div>
      <div className="page-actions"><button onClick={duplicatePage}>⧉ نسخ</button><button onClick={deletePage}>🗑 حذف</button><span>Zoom</span><button onClick={()=>setZoom(z=>Math.max(60,z-10))}>−</button><b>{zoom}%</b><button onClick={()=>setZoom(z=>Math.min(140,z+10))}>＋</button></div>
    </div>
    {games&&<div className="modal-backdrop"><div className="games-modal glass-card"><button className="modal-close" onClick={()=>setGames(false)}>×</button><span className="eyebrow">Classroom Games</span><h2>مركز الألعاب الصفية</h2><div className="games-grid">{[['🧠','Memory Cards','بطاقات الذاكرة'],['🎁','Mystery Box','الصندوق الغامض'],['⚡','Quiz Race','سباق الأسئلة'],['🔗','Smart Match','وصل الإجابة'],['🎡','Random Wheel','العجلة العشوائية'],['🎲','Dice','النرد']].map(([i,en,ar])=><button key={en} onClick={()=>{setRewards(r=>r+5);setGames(false)}}><span>{i}</span><b>{ar}</b><small>{en} · +5 ⭐</small></button>)}</div></div></div>}
  </div>
}
