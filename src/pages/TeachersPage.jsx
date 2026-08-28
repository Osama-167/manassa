import { useEffect, useMemo, useState } from 'react';
import TeacherCard from '../components/TeacherCard';
import PageHeader from '../components/PageHeader';
import { teachersApi } from '../services/api';
import { normalizeTeacher } from '../utils/adapters';

export default function TeachersPage(){
  const [q,setQ]=useState(''); const [subject,setSubject]=useState(''); const [teachers,setTeachers]=useState([]); const [followed,setFollowed]=useState([]); const [error,setError]=useState('');
  useEffect(()=>{teachersApi.list(subject?`subject=${encodeURIComponent(subject)}`:'').then(r=>setTeachers((r.teachers||[]).map(normalizeTeacher))).catch(e=>setError(e.message))},[subject]);
  const filtered=useMemo(()=>teachers.filter(t=>(t.name+t.subject+t.specialty).toLowerCase().includes(q.toLowerCase())),[q,teachers]);
  const toggle=async(id)=>{try{const r=await teachersApi.follow(id);setFollowed(v=>r.following?[...new Set([...v,id])]:v.filter(x=>x!==id))}catch(e){setError(e.message)}};
  return <><PageHeader title="اكتشف المدرسين" subtitle="ابحث، شاهد التقييمات، تابع المدرس ثم احجز الجلسة المناسبة."/>{error&&<div className="form-error">{error}</div>}<div className="filter-bar glass-card"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحث باسم المدرس أو المادة..."/><select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">كل المواد</option><option value="Math">رياضيات</option><option value="Physics">فيزياء</option><option value="Programming">برمجة</option><option value="Biology">أحياء</option></select><select defaultValue="rating"><option value="rating">الأعلى تقييمًا</option></select></div>{filtered.length?<div className="teachers-grid dashboard-teachers">{filtered.map(t=><TeacherCard key={t.id} teacher={t} followed={followed.includes(t.id)} onFollow={toggle}/>)}</div>:<div className="empty-state glass-card">لا يوجد مدرسون مطابقون حاليًا.</div>}</>}
