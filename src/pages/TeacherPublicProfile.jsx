import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingsApi, paymentsApi, sessionsApi, teachersApi } from '../services/api';
import { formatDate, formatTime, normalizeTeacher } from '../utils/adapters';

export default function TeacherPublicProfile(){
  const {id}=useParams(); const navigate=useNavigate(); const {user}=useAuth();
  const [teacher,setTeacher]=useState(null); const [sessions,setSessions]=useState([]); const [follow,setFollow]=useState(false); const [busy,setBusy]=useState(''); const [error,setError]=useState('');
  useEffect(()=>{Promise.all([teachersApi.get(id),sessionsApi.list()]).then(([t,s])=>{setTeacher(normalizeTeacher(t.teacher));setSessions((s.sessions||[]).filter(x=>(x.teacher?._id||x.teacher)===id))}).catch(e=>setError(e.message))},[id]);
  const nextSession=useMemo(()=>sessions.find(s=>s.status==='scheduled')||sessions[0],[sessions]);
  const toggleFollow=async()=>{if(!user)return navigate('/login');if(user.role!=='student')return setError('المتابعة متاحة لحساب الطالب فقط.');try{const r=await teachersApi.follow(id);setFollow(r.following)}catch(e){setError(e.message)}};
  const book=async(session)=>{if(!user)return navigate('/login');if(user.role!=='student')return setError('حجز الحصص متاح للطلاب فقط.');setBusy(session._id);setError('');try{const {booking}=await bookingsApi.create(session._id);if(booking.paymentStatus==='paid'){navigate('/student/bookings');return;}const checkout=await paymentsApi.checkout(booking._id,'mock');window.location.assign(checkout.checkoutUrl)}catch(e){setError(e.message)}finally{setBusy('')}};
  if(error&&!teacher)return <div className="public-profile-page"><div className="empty-state glass-card">{error}</div></div>;
  if(!teacher)return <div className="route-loading">جاري تحميل ملف المدرس...</div>;
  return <div className="public-profile-page" dir="rtl"><div className="profile-backdrop"></div><div className="profile-shell">
    <div className="profile-actions"><button className="btn btn-soft" onClick={toggleFollow}>{follow?'✓ متابَع':'🔔 متابعة المدرس'}</button><button className="icon-btn">↗</button></div>
    <div className="profile-hero"><img src={teacher.image} alt={teacher.name}/><div className="profile-name"><h1>{teacher.handle}</h1>{teacher.verified&&<span>✓</span>}</div><h2>{teacher.name}</h2><p>{teacher.bio}</p><strong>{teacher.followers.toLocaleString('ar-EG')} متابع · ⭐ {teacher.rating}</strong><div className="social-row"><button>▶</button><button>f</button><button>◎</button><button>𝕏</button></div></div>
    {error&&<div className="form-error">{error}</div>}
    <div className="bio-offers">
      <article className="glass-card offer-card"><div className="offer-main"><div className="offer-art gradient">🎯</div><div><h3>جلسات مباشرة مع {teacher.name}</h3><p>اختر من المواعيد المنشورة واحجز من خلال الـBackend الحقيقي.</p><b>{teacher.price} ج.م / السعر المرجعي</b></div></div>{nextSession?<div className="session-offer-list">{sessions.slice(0,4).map(s=><div className="session-offer-row" key={s._id}><div><b>{s.title}</b><small>{formatDate(s.startsAt)} · {formatTime(s.startsAt)} · {s.price} ج.م</small></div><button className="btn btn-dark btn-sm" disabled={busy===s._id} onClick={()=>book(s)}>{busy===s._id?'جاري الحجز...':'احجز الآن'}</button></div>)}</div>:<div className="empty-state compact">لا توجد جلسات منشورة حاليًا.</div>}</article>
      <article className="glass-card offer-card"><div className="offer-main"><div className="offer-art">📚</div><div><h3>مكتبة المدرس والكورسات</h3><p>سيتم عرض الكورسات والملفات الرقمية الخاصة بالمدرس من الـAPI مع توسعة الـCourse Marketplace.</p></div></div></article>
    </div>
  </div></div>
}
