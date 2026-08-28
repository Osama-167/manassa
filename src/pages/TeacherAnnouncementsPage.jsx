import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { announcementsApi } from '../services/api';
import { formatDate, formatTime } from '../utils/adapters';

export default function TeacherAnnouncementsPage(){
  const {user}=useAuth(); const [items,setItems]=useState([]); const [show,setShow]=useState(false); const [form,setForm]=useState({title:'',body:''}); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const load=()=>announcementsApi.list().then(r=>setItems((r.announcements||[]).filter(x=>(x.teacher?._id||x.teacher)===user.id))).catch(e=>setError(e.message));
  useEffect(()=>{load()},[user.id]);
  const publish=async()=>{if(!form.title.trim()||!form.body.trim())return;setBusy(true);setError('');try{await announcementsApi.create(form);setForm({title:'',body:''});setShow(false);await load()}catch(e){setError(e.message)}finally{setBusy(false)}};
  return <><PageHeader title="إعلاناتي" subtitle="انشر تحديثاتك لتظهر للطلاب من الـBackend مباشرة." actions={<button onClick={()=>setShow(!show)} className="btn btn-primary">+ إعلان جديد</button>}/>{error&&<div className="form-error">{error}</div>}{show&&<section className="panel glass-card composer"><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="عنوان الإعلان"/><textarea value={form.body} onChange={e=>setForm({...form,body:e.target.value})} placeholder="اكتب تفاصيل الإعلان..."/><button className="btn btn-primary" disabled={busy} onClick={publish}>{busy?'جاري النشر...':'نشر الآن'}</button></section>}<div className="announcement-grid">{items.map(x=><article className="glass-card announcement-card" key={x._id}><div className="announcement-head"><span>{user.name?.charAt(0)}</span><div><b>{user.name}</b><small>{formatDate(x.publishedAt)} · {formatTime(x.publishedAt)}</small></div><i>Published</i></div><h3>{x.title}</h3><p>{x.body}</p></article>)}</div>{!items.length&&!error&&<div className="empty-state glass-card">لم تنشر أي إعلان بعد.</div>}</>}
