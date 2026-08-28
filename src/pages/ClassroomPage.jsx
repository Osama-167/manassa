import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import InteractiveBoard from '../components/InteractiveBoard';
import { useAuth } from '../context/AuthContext';
import { getClassroomSocket } from '../services/socket';
import { sessionsApi, uploadApi } from '../services/api';
import ip from '../ip';

const modes=[
  ['whiteboard','✏️','سبورة'],['presentation','📑','عرض'],['pdf','📕','PDF'],['image','🖼️','صورة'],['video','🎬','فيديو'],
  ['screen','🖥️','الشاشة'],['quiz','🎯','سؤال'],['student-work','👨‍🎓','حل طالب']
];
const people=[
  {name:'أ. سارة أحمد',role:'المدرس',mic:true,cam:true,hand:false},{name:'أ. محمود حسن',role:'Teaching Assistant',mic:true,cam:true,hand:false},{name:'عمر محمد',role:'طالب',mic:true,cam:true,hand:true},
  {name:'مريم خالد',role:'طالب',mic:false,cam:true,hand:false},{name:'علي حسن',role:'طالب',mic:false,cam:false,hand:false},
  {name:'نور أحمد',role:'طالب',mic:true,cam:true,hand:true},{name:'يوسف عادل',role:'طالب',mic:false,cam:true,hand:false}
];
const lessonKit=[
  {mode:'presentation',icon:'📑',title:'مقدمة الدرس',meta:'6 Slides'},
  {mode:'video',icon:'🎬',title:'فيديو تمهيدي',meta:'04:12'},
  {mode:'whiteboard',icon:'✏️',title:'شرح على السبورة',meta:'Activity'},
  {mode:'pdf',icon:'📕',title:'Worksheet',meta:'PDF · 3 pages'},
  {mode:'quiz',icon:'🎯',title:'Quick Check',meta:'4 questions'}
];

function EmptyMedia({icon,title,description,host,onAdd}){return <div className="teaching-empty"><span>{icon}</span><h2>{title}</h2><p>{description}</p>{host&&<button onClick={onAdd}>＋ إضافة محتوى</button>}</div>}

export default function ClassroomPage(){
  const nav=useNavigate();const [params]=useSearchParams();const {user}=useAuth();const sessionId=params.get('session');const host=user?.role==='teacher'||user?.role==='admin';const uploadRef=useRef(null);
  const [sessionInfo,setSessionInfo]=useState(null);const [participants,setParticipants]=useState([]);const [roomError,setRoomError]=useState('');
  const [mic,setMic]=useState(true),[cam,setCam]=useState(true),[hand,setHand]=useState(false),[recording,setRecording]=useState(false);
  const [mode,setMode]=useState('whiteboard'),[layout,setLayout]=useState('focus'),[rightPanel,setRightPanel]=useState('participants'),[panelOpen,setPanelOpen]=useState(true);
  const [messages,setMessages]=useState([]);const [message,setMessage]=useState('');
  const [notes,setNotes]=useState('راجع مثال رقم 3 قبل نهاية الحصة.\nاسأل الطلاب عن الفرق بين المتغير والثابت.');
  const [wmPos,setWmPos]=useState({top:14,left:40}),[showAdd,setShowAdd]=useState(false),[uploadKind,setUploadKind]=useState('image');
  const [showLessonKit,setShowLessonKit]=useState(false),[showControls,setShowControls]=useState(false),[showBreakouts,setShowBreakouts]=useState(false),[showBoards,setShowBoards]=useState(false),[showWaiting,setShowWaiting]=useState(false),[showBackstage,setShowBackstage]=useState(false),[showHub,setShowHub]=useState(false),[hubTab,setHubTab]=useState('before');
  const [announcement,setAnnouncement]=useState('');
  const [roomSettings,setRoomSettings]=useState({locked:false,chat:true,studentDraw:false,studentShare:false,cameras:true});
  const [slide,setSlide]=useState(1),[quizAnswer,setQuizAnswer]=useState(null),[pollVotes,setPollVotes]=useState({understand:18,again:4,lost:2});
  const [assets,setAssets]=useState([
    {id:1,type:'presentation',name:'Algebra Revision.pptx',meta:'12 slides'},
    {id:2,type:'pdf',name:'Worksheet - Chapter 4.pdf',meta:'3 pages'},
    {id:3,type:'image',name:'Graph Example.png',meta:'Image'},
    {id:4,type:'video',name:'Quadratic Functions.mp4',meta:'04:12'}
  ]);
  const [activeAsset,setActiveAsset]=useState(null);
  useEffect(()=>{const id=setInterval(()=>setWmPos({top:10+Math.random()*72,left:8+Math.random()*75}),4500);return()=>clearInterval(id)},[]);
  useEffect(()=>{
    if(!sessionId){setRoomError('افتح الفصل من حجز أو جلسة مرتبطة بـ sessionId.');return;}
    sessionsApi.get(sessionId).then(r=>setSessionInfo(r.session)).catch(e=>setRoomError(e.message));
    const socket=getClassroomSocket();
    const onParticipants=(list)=>setParticipants(list||[]);
    const onChat=(msg)=>setMessages(m=>[...m,msg]);
    const onError=(e)=>setRoomError(e?.message||'تعذر دخول الفصل');
    socket.on('classroom:participants',onParticipants);socket.on('classroom:chat',onChat);socket.on('classroom:error',onError);
    socket.connect();socket.emit('classroom:join',{sessionId});
    return()=>{socket.off('classroom:participants',onParticipants);socket.off('classroom:chat',onChat);socket.off('classroom:error',onError);socket.disconnect()};
  },[sessionId]);
  useEffect(()=>()=>assets.forEach(a=>a.url&&URL.revokeObjectURL(a.url)),[]); // local preview cleanup on unmount

  const send=()=>{if(!message.trim()||!sessionId)return;getClassroomSocket().emit('classroom:chat',{sessionId,text:message});setMessage('')};
  const toggleHand=()=>{const next=!hand;setHand(next);if(sessionId)getClassroomSocket().emit('classroom:raise-hand',{sessionId,raised:next})};
  const activeByType=type=>[...assets].reverse().find(a=>a.type===type&&(activeAsset===null||a.id===activeAsset))||[...assets].reverse().find(a=>a.type===type);
  const requestUpload=kind=>{setUploadKind(kind);setShowAdd(false);setTimeout(()=>uploadRef.current?.click(),0)};
  const accept=useMemo(()=>uploadKind==='image'?'image/*':uploadKind==='video'?'video/*':uploadKind==='pdf'?'.pdf':'.ppt,.pptx,.pdf',[uploadKind]);
  const upload=async e=>{const f=e.target.files?.[0];if(!f)return;let url=['image','video','pdf'].includes(uploadKind)?URL.createObjectURL(f):null;let meta=`${Math.max(1,Math.round(f.size/1024))} KB`;try{if(host){const result=await uploadApi(f);if(result.file?.url){if(url)URL.revokeObjectURL(url);url=['image','video','pdf'].includes(uploadKind)?`${ip}${result.file.url}`:null;meta=`${Math.max(1,Math.round((result.file.size||f.size)/1024))} KB · محفوظ على السيرفر`}}}catch(err){setRoomError(err.message)}const item={id:Date.now(),type:uploadKind,name:f.name,meta,url};setAssets(a=>[...a,item]);setActiveAsset(item.id);setMode(uploadKind);e.target.value=''};
  const panelTitle={participants:'المشاركون',chat:'محادثة الفصل',assets:'مكتبة الحصة',notes:host?'ملاحظات المدرس':'ملاحظاتي'}[rightPanel];
  const livePeople=participants.length?participants:people;
  const hands=livePeople.filter(p=>p.hand);
  const selectedAsset=activeByType(mode);

  const teachingArea=()=>{
    if(mode==='whiteboard')return <InteractiveBoard compact host={host} sessionId={sessionId} readOnly={!host&&!sessionInfo?.settings?.studentDrawingEnabled}/>;
    if(mode==='presentation')return <div className="presentation-stage"><div className="presenter-badge">Slide {slide} / 12</div><div className="slide-canvas"><span className="slide-kicker">ALGEBRA · GRADE 10</span><h1>{slide===1?'Quadratic Functions':slide===2?'شكل المنحنى وتحويلاته':slide===3?'مثال محلول خطوة بخطوة':`مراجعة سريعة — Slide ${slide}`}</h1><div className="slide-formula">y = ax² + bx + c</div><div className="slide-demo-grid"><div><b>①</b><span>حدد قيم a, b, c</span></div><div><b>②</b><span>احسب نقطة الرأس</span></div><div><b>③</b><span>ارسم المنحنى</span></div></div><small>{selectedAsset?.name||'Algebra Revision.pptx'}</small></div><div className="slide-nav"><button onClick={()=>setSlide(s=>Math.max(1,s-1))}>→ السابق</button><div>{Array.from({length:6},(_,i)=><i key={i} className={slide===i+1?'active':''} onClick={()=>setSlide(i+1)}/>)}</div><button onClick={()=>setSlide(s=>Math.min(12,s+1))}>التالي ←</button></div>{host&&<div className="presenter-notes"><b>Presenter Notes</b><span>اشرح المثال ثم اطلب من عمر تحديد نقطة الرأس.</span></div>}</div>;
    if(mode==='image'){if(selectedAsset?.url)return <div className="media-stage image-stage"><img src={selectedAsset.url} alt={selectedAsset.name}/><div className="media-float-tools"><button>✏️ رسم</button><button>➜ Label</button><button>▧ Cover</button></div></div>;return <EmptyMedia icon="🖼️" title="صورة داخل الحصة" description="ارفع صورة ثم ارسم واكتب عليها مباشرة." host={host} onAdd={()=>requestUpload('image')}/>}
    if(mode==='video'){if(selectedAsset?.url)return <div className="media-stage video-stage"><video src={selectedAsset.url} controls/><div className="pause-explain">✏️ Pause & Explain</div></div>;return <div className="video-demo"><div className="video-demo-screen"><span>▶</span><h2>Quadratic Functions — Visual Explanation</h2><p>00:35 ━━━━━━━━●━━━━ 04:12</p></div><div className="video-demo-actions"><button>⏸ Pause & Explain</button>{host&&<button onClick={()=>requestUpload('video')}>＋ رفع فيديو</button>}</div></div>}
    if(mode==='pdf'){if(selectedAsset?.url)return <div className="pdf-stage"><object data={selectedAsset.url} type="application/pdf"><p>تعذر عرض الملف داخل المتصفح.</p></object><div className="pdf-overlay-tools">✏️ Annotate · 🖍️ Highlight · 👁️ Cover</div></div>;return <div className="pdf-demo"><div className="paper-sheet"><span>WORKSHEET · PAGE 1 / 3</span><h2>Quadratic Functions Practice</h2><p>1) Solve: x² + 5x + 6 = 0</p><p>2) Find the vertex of y = x² − 4x + 3</p><div className="answer-space"/></div>{host&&<button onClick={()=>requestUpload('pdf')}>＋ رفع PDF حقيقي</button>}</div>}
    if(mode==='screen')return <EmptyMedia icon="🖥️" title="مشاركة الشاشة" description={host?'واجهة جاهزة لربط Screen Sharing API في مرحلة الـBackend/WebRTC.':'المدرس لم يبدأ مشاركة الشاشة بعد.'} host={false}/>;
    if(mode==='quiz')return <div className="live-quiz"><div className="quiz-status"><span>LIVE QUESTION</span><b>أجاب 22 / 24</b></div><h2>ما ناتج 8 × 7 ؟</h2><div className="quiz-options">{[['A','54',9],['B','56',81],['C','64',6],['D','48',4]].map(([k,v,p])=><button key={k} className={quizAnswer===k?'selected':''} onClick={()=>setQuizAnswer(k)}><span>{k}</span><b>{v}</b>{host&&<i style={{width:`${p}%`}}/>}{host&&<small>{p}%</small>}</button>)}</div>{host&&<div className="quiz-host-actions"><button>💡 Hint</button><button>👁 Reveal Answer</button><button>➜ Next Question</button></div>}</div>;
    if(mode==='student-work')return <div className="student-work-stage"><div className="student-work-head"><div><span className="p-avatar">ع</span><div><b>حل عمر محمد</b><small>Private Board · تم التسليم الآن</small></div></div>{host&&<button>📢 عرض الحل للفصل</button>}</div><div className="student-answer-paper"><h3>Solve: x² + 5x + 6 = 0</h3><p>x² + 5x + 6 = (x + 2)(x + 3)</p><p>∴ x = -2 , -3</p><span className="teacher-mark">✓ ممتاز +5⭐</span></div>{host&&<div className="grading-bar"><button>✅ صحيح</button><button>↻ حاول مرة أخرى</button><button>💡 تلميح</button><button>💬 تعليق</button></div>}</div>;
    return null;
  };

  return <div className="classroom-pro classroom-v3" dir="rtl">
    {roomError&&<div className="classroom-error-banner">{roomError}</div>}
    <input ref={uploadRef} type="file" accept={accept} hidden onChange={upload}/>
    <header className="classroom-pro-header">
      <div className="class-brand"><span>E</span><div><b>{sessionInfo?.title||'EduNexus Classroom'}</b><small><i/> LIVE · {livePeople.length} حاضر · 00:42:18 {recording?' · ● REC':''}</small></div></div>
      <div className="class-scene-switcher"><span>Layout</span><select value={layout} onChange={e=>setLayout(e.target.value)}><option value="focus">Teaching Focus</option><option value="split">Split View</option><option value="gallery">Gallery</option><option value="teacher">Teacher Focus</option></select></div>
      <div className="class-header-actions"><button onClick={()=>setShowHub(true)}>📚 Class Hub</button>{host&&<button onClick={()=>setShowWaiting(true)}>🚪 Waiting 3</button>}<button onClick={()=>setPanelOpen(!panelOpen)}>☷ اللوحة</button>{host&&<button className={recording?'recording':''} onClick={()=>setRecording(!recording)}>● {recording?'Recording':'Record'}</button>}<button className="leave" onClick={()=>nav(host?'/teacher':'/student')}>{host?'إنهاء الحصة':'مغادرة'}</button></div>
    </header>

    <div className="teaching-mode-bar">
      <div className="mode-buttons">{modes.map(([m,i,l])=><button key={m} className={mode===m?'active':''} onClick={()=>setMode(m)}><span>{i}</span>{l}</button>)}</div>
      {host&&<div className="teacher-room-actions"><div className="add-content-wrap"><button className="add-content-btn" onClick={()=>setShowAdd(!showAdd)}>＋ إضافة</button>{showAdd&&<div className="add-content-menu">{[['whiteboard','✏️','سبورة جديدة'],['image','🖼️','صورة'],['video','🎬','فيديو'],['presentation','📑','عرض PPT'],['pdf','📕','PDF'],['quiz','🎯','سؤال سريع']].map(([m,i,l])=><button key={m} onClick={()=>m==='whiteboard'||m==='quiz'?(setMode(m),setShowAdd(false)):requestUpload(m)}><span>{i}</span>{l}</button>)}</div>}</div><button onClick={()=>setShowLessonKit(true)}>🧳 Lesson Kit</button><button onClick={()=>setShowBackstage(true)}>🎛️ Backstage</button><button onClick={()=>setShowBoards(true)}>📝 Student Boards</button><button onClick={()=>setShowControls(true)}>⚙️ Controls</button></div>}
    </div>
    {announcement&&<div className="class-announcement-banner"><span>📢</span><b>{announcement}</b><button onClick={()=>setAnnouncement('')}>×</button></div>}

    <div className={`classroom-workspace layout-${layout} ${panelOpen?'':'panel-closed'}`}>
      <main className="class-center">
        <div className="video-strip"><div className="teacher-cam"><div className="avatar-xl">س</div><div><b>أ. سارة أحمد</b><small>Host · تتحدث الآن</small></div><span>🎙️</span></div><div className={`mini-cam ${cam?'':'camera-off'}`}><div className="avatar-lg">ع</div><small>{host?'Preview':'أنت'}</small></div>{['م','ن','ي'].map(x=><div className="mini-cam student-mini" key={x}><div className="avatar-lg">{x}</div><small>طالب</small></div>)}</div>
        <section className="main-teaching-area">{teachingArea()}</section>
        <div className="understanding-bar"><span>فهم الفصل</span><button onClick={()=>setPollVotes(p=>({...p,understand:p.understand+1}))}>🟢 فهمت <b>{pollVotes.understand}</b></button><button onClick={()=>setPollVotes(p=>({...p,again:p.again+1}))}>🟡 محتاج إعادة <b>{pollVotes.again}</b></button><button onClick={()=>setPollVotes(p=>({...p,lost:p.lost+1}))}>🔴 مش فاهم <b>{pollVotes.lost}</b></button>{host&&<button className="random-student">🎲 طالب عشوائي: عمر</button>}</div>
      </main>

      {panelOpen&&<aside className="class-panel room-side-panel">
        <div className="panel-tabs"><button className={rightPanel==='participants'?'active':''} onClick={()=>setRightPanel('participants')}>👥</button><button className={rightPanel==='chat'?'active':''} onClick={()=>setRightPanel('chat')}>💬</button><button className={rightPanel==='assets'?'active':''} onClick={()=>setRightPanel('assets')}>📁</button><button className={rightPanel==='notes'?'active':''} onClick={()=>setRightPanel('notes')}>📝</button></div>
        <div className="class-panel-title"><b>{panelTitle}</b><span>{rightPanel==='participants'?'12':rightPanel==='assets'?assets.length:''}</span></div>
        {rightPanel==='participants'&&<div className="participants-list"><div className="hand-queue">✋ Raised Hands <b>{hands.length}</b>{hands.map((p,i)=><span key={p.name}>{i+1}. {p.name}</span>)}</div>{livePeople.map((p,i)=><div className="participant" key={p.name}><span className="p-avatar">{p.name.replace('أ. ','').charAt(0)}</span><div><b>{p.name}</b><small>{p.role}{p.hand?' · ✋':''}</small></div><i>{p.mic?'🎙️':'🔇'}</i>{host&&i>0&&<button className="participant-more" title="Invite to board / mute / reward">•••</button>}</div>)}</div>}
        {rightPanel==='chat'&&<><div className="chat-messages">{messages.map((m,i)=><div className={m.name.includes('سارة')?'teacher-msg':''} key={i}><b>{m.name}</b><p>{m.text}</p><small>الآن</small></div>)}</div><div className="chat-input"><input value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="اكتب سؤالك..."/><button onClick={send}>➤</button></div></>}
        {rightPanel==='assets'&&<div className="room-assets"><div className="asset-filter"><b>My Teaching Library</b>{host&&<button onClick={()=>setShowAdd(true)}>＋</button>}</div>{assets.map(a=><button key={a.id} onClick={()=>{setActiveAsset(a.id);setMode(a.type)}}><span>{a.type==='video'?'🎬':a.type==='image'?'🖼️':a.type==='pdf'?'📕':'📑'}</span><div><b>{a.name}</b><small>{a.meta}</small></div><i>←</i></button>)}</div>}
        {rightPanel==='notes'&&<div className="private-notes"><span>🔒 {host?'لا يراها الطلاب':'خاصة بك فقط'}</span><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="اكتب ملاحظاتك أثناء الحصة..."/><button>＋ 🔖 Bookmark اللحظة الحالية</button></div>}
      </aside>}
    </div>

    <div className="dynamic-watermark" style={{top:`${wmPos.top}%`,left:`${wmPos.left}%`}}>🛡️ {user?.role}: {user?.name} · ID: {user?.id?.slice(-6)}</div>
    <footer className="class-controls"><button className={!mic?'off':''} onClick={()=>setMic(!mic)}><span>{mic?'🎙️':'🔇'}</span><small>{mic?'الميكروفون':'مكتوم'}</small></button><button className={!cam?'off':''} onClick={()=>setCam(!cam)}><span>{cam?'📹':'🚫'}</span><small>{cam?'الكاميرا':'مغلقة'}</small></button><button onClick={()=>setMode('screen')}><span>🖥️</span><small>مشاركة الشاشة</small></button><button className={hand?'raised':''} onClick={toggleHand}><span>✋</span><small>{hand?'تم رفع اليد':'رفع اليد'}</small></button><button onClick={()=>setMode('quiz')}><span>🎯</span><small>Quick Question</small></button><button onClick={()=>setRightPanel('chat')}><span>💬</span><small>الدردشة</small></button>{host&&<button className="host-control" onClick={()=>setShowBreakouts(true)}><span>👥</span><small>Breakout</small></button>}{host&&<button className="host-control" onClick={()=>{const a=window.prompt('اكتب الإعلان الذي سيظهر لكل الطلاب','الاختبار القادم يوم الأحد');if(a)setAnnouncement(a)}}><span>📢</span><small>إعلان</small></button>}</footer>

    {showBackstage&&<div className="modal-backdrop"><div className="room-modal backstage-modal"><button className="modal-close" onClick={()=>setShowBackstage(false)}>×</button><span className="eyebrow">TEACHER BACKSTAGE</span><h2>جهّز المحتوى قبل عرضه للطلاب</h2><p>افتح أي ملف في الكواليس، راجعه، ثم اضغط Push to Class عندما يكون جاهزاً.</p><div className="backstage-grid">{assets.map(a=><div key={a.id}><span>{a.type==='video'?'🎬':a.type==='image'?'🖼️':a.type==='pdf'?'📕':'📑'}</span><div><b>{a.name}</b><small>{a.meta}</small></div><button onClick={()=>{setActiveAsset(a.id);setMode(a.type);setShowBackstage(false)}}>Push to Class</button></div>)}</div><button className="modal-primary" onClick={()=>requestUpload('presentation')}>＋ إضافة محتوى للكواليس</button></div></div>}

    {showHub&&<div className="modal-backdrop"><div className="room-modal class-hub-modal"><button className="modal-close" onClick={()=>setShowHub(false)}>×</button><span className="eyebrow">CLASS JOURNEY</span><h2>مركز الحصة الكامل</h2><div className="hub-tabs"><button className={hubTab==='before'?'active':''} onClick={()=>setHubTab('before')}>قبل الحصة</button><button className={hubTab==='during'?'active':''} onClick={()=>setHubTab('during')}>أثناء الحصة</button><button className={hubTab==='after'?'active':''} onClick={()=>setHubTab('after')}>بعد الحصة</button></div>{hubTab==='before'&&<div className="hub-content"><div className="hub-summary"><b>مراجعة الجبر النهائية</b><span>أ. سارة أحمد · 60 دقيقة · 24 طالب</span></div><div className="hub-card-grid"><button>📑<b>Preparation Slides</b><small>6 slides</small></button><button>📕<b>Required Reading</b><small>Chapter 4</small></button><button>🎯<b>Pre-class Quiz</b><small>5 questions</small></button><button>📎<b>Files</b><small>3 resources</small></button></div></div>}{hubTab==='during'&&<div className="hub-content"><div className="hub-metrics"><span><b>22/24</b> حاضر</span><span><b>91%</b> متوسط الحضور</span><span><b>2</b> Raised hands</span><span><b>24</b> Answers</span></div><div className="attendance-table">{[['عمر محمد','7:01 PM','42 min','95%'],['مريم خالد','7:00 PM','43 min','98%'],['علي حسن','7:06 PM','37 min','84%']].map(r=><div key={r[0]}>{r.map(x=><span key={x}>{x}</span>)}</div>)}</div></div>}{hubTab==='after'&&<div className="hub-content"><div className="hub-card-grid after">{[['🎥','Recording','58:21'],['⏪','Smart Replay','8 chapters'],['✏️','Whiteboard','5 pages'],['📑','Slides','12 slides'],['📒','Lesson Summary','Ready to review'],['📎','Resources','6 files'],['🎯','Quiz Results','22/24'],['📝','Homework','Due Sunday']].map(([i,t,m])=><button key={t}><span>{i}</span><b>{t}</b><small>{m}</small></button>)}</div><div className="replay-timeline"><b>Smart Replay Timeline</b>{[['00:00','Introduction'],['06:14','Quadratic Functions'],['14:20','Whiteboard Example'],['27:10','Student Question'],['36:40','Video'],['43:12','Quiz']].map(([t,l])=><button key={t}><span>{t}</span><i/><b>{l}</b></button>)}</div></div>}</div></div>}

    {showLessonKit&&<div className="modal-backdrop"><div className="room-modal lesson-kit-modal"><button className="modal-close" onClick={()=>setShowLessonKit(false)}>×</button><span className="eyebrow">PREPARED CLASS</span><h2>Lesson Kit — مراجعة الجبر</h2><p>كل محتوى الحصة مرتب مسبقاً. انتقل للنشاط التالي بضغطة واحدة.</p><div className="lesson-kit-list">{lessonKit.map((x,i)=><button key={x.title} onClick={()=>{setMode(x.mode);setShowLessonKit(false)}}><b>{i+1}</b><span>{x.icon}</span><div><strong>{x.title}</strong><small>{x.meta}</small></div><i>←</i></button>)}</div><button className="modal-primary" onClick={()=>{setMode('presentation');setShowLessonKit(false)}}>بدء أول نشاط →</button></div></div>}

    {showControls&&<div className="modal-backdrop"><div className="room-modal controls-modal"><button className="modal-close" onClick={()=>setShowControls(false)}>×</button><span className="eyebrow">HOST CONTROLS</span><h2>إدارة الفصل</h2><div className="control-grid">{Object.entries(roomSettings).map(([k,v])=><label key={k}><div><b>{({locked:'قفل الغرفة',chat:'السماح بالدردشة',studentDraw:'رسم الطلاب',studentShare:'مشاركة شاشة الطلاب',cameras:'كاميرات الطلاب'})[k]}</b><small>{v?'مفعّل':'غير مفعّل'}</small></div><input type="checkbox" checked={v} onChange={()=>setRoomSettings(s=>({...s,[k]:!s[k]}))}/></label>)}</div><div className="host-danger-row"><button>🔇 Mute All</button><button>📹 Cameras Off</button><button className="danger">⛔ End Class for All</button></div></div></div>}

    {showBreakouts&&<div className="modal-backdrop"><div className="room-modal"><button className="modal-close" onClick={()=>setShowBreakouts(false)}>×</button><span className="eyebrow">BREAKOUT ROOMS</span><h2>تقسيم الطلاب إلى مجموعات</h2><div className="breakout-grid">{['A','B','C','D'].map((r,i)=><div key={r}><span>Room {r}</span><b>{i<2?3:2} طلاب</b><small>🎥 Video · 💬 Chat · ✏️ Board</small><button>دخول الغرفة</button></div>)}</div><button className="modal-primary">Bring Everyone Back</button></div></div>}

    {showBoards&&<div className="modal-backdrop"><div className="room-modal student-boards-modal"><button className="modal-close" onClick={()=>setShowBoards(false)}>×</button><span className="eyebrow">PRIVATE STUDENT BOARDS</span><h2>حلول الطلاب الفردية</h2><p>كل طالب يحل على نسخة خاصة لا يراها باقي الفصل حتى تختار عرضها.</p><div className="boards-grid">{[['عمر محمد','✅ تم'],['مريم خالد','✍️ يكتب'],['علي حسن','✍️ يكتب'],['نور أحمد','✅ تم'],['يوسف عادل','⏳ لم يبدأ']].map(([n,s])=><button key={n} onClick={()=>{setMode('student-work');setShowBoards(false)}}><span className="p-avatar">{n.charAt(0)}</span><b>{n}</b><small>{s}</small><i>عرض ←</i></button>)}</div></div></div>}

    {showWaiting&&<div className="modal-backdrop"><div className="room-modal waiting-modal"><button className="modal-close" onClick={()=>setShowWaiting(false)}>×</button><span className="eyebrow">WAITING ROOM</span><h2>3 طلاب بانتظار الدخول</h2>{['كريم أحمد','ليلى محمد','حسن علي'].map(n=><div className="waiting-person" key={n}><span className="p-avatar">{n.charAt(0)}</span><b>{n}</b><div><button>قبول</button><button>رفض</button></div></div>)}<button className="modal-primary">Admit All</button></div></div>}
  </div>
}
