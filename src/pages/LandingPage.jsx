import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import TeacherCard from '../components/TeacherCard';
import { teachersApi } from '../services/api';
import { normalizeTeacher } from '../utils/adapters';

export default function LandingPage(){
  const [teachers,setTeachers]=useState([]);
  useEffect(()=>{teachersApi.list('verified=true').then(r=>setTeachers((r.teachers||[]).slice(0,4).map(normalizeTeacher))).catch(()=>setTeachers([]))},[]);
  return <div className="landing" dir="rtl">
    <nav className="landing-nav container"><Logo/><div className="landing-links"><a href="#about">عن المنصة</a><a href="#teachers">أفضل المدرسين</a><a href="#features">المميزات</a></div><div className="nav-actions"><Link to="/login" className="btn btn-ghost">تسجيل الدخول</Link><Link to="/signup" className="btn btn-primary">ابدأ الآن</Link></div></nav>
    <section className="hero container">
      <div className="hero-copy"><span className="eyebrow">منصة تعليمية متكاملة للمدرس والطالب</span><h1>تعلم مع أفضل المدرسين<br/><span>وادخل فصلك من أي مكان.</span></h1><p>تابع المدرسين، احجز وادفع، ادخل الحصة المباشرة، استخدم السبورة التفاعلية، حل الواجبات وتابع تقدمك — كل ذلك في مكان واحد.</p><div className="hero-actions"><Link to="/signup?role=student" className="btn btn-primary btn-lg">ابدأ كطالب</Link><Link to="/signup?role=teacher" className="btn btn-soft btn-lg">انضم كمدرس</Link></div><div className="trust-row"><span>✓ حجز ودفع آمن</span><span>✓ فصل مباشر + Whiteboard</span><span>✓ تقييمات موثقة</span></div></div>
      <div className="hero-visual"><div className="session-window"><div className="session-top"><span/><span/><span/><strong>EduNexus Live Classroom</strong></div><div className="session-grid"><div className="video-tile teacher-video"><div className="avatar-xl">س</div><b>أ. سارة أحمد</b><small>المدرسة</small></div><div className="board-preview"><div className="board-mini-top">Whiteboard <span>LIVE</span></div><div className="formula">x² + 5x + 6 = 0</div><div className="board-line"/><div className="board-line short"/><div className="board-note">✨ الطالب عمر حصل على +5 نقاط</div></div></div><div className="session-controls"><span>🎙️</span><span>📹</span><span>🖥️</span><span>✋</span><span className="hangup">☎</span></div></div><div className="floating-card rating-card">⭐ 4.9<small>متوسط تقييم المدرسين</small></div><div className="floating-card booking-card">✓ تم الحجز<small>الحصة اليوم 8:30 م</small></div></div>
    </section>
    <section className="section section-soft" id="about"><div className="container intro-grid"><div><span className="eyebrow">مش مجرد فيديوهات مسجلة</span><h2>Marketplace + LMS + Live Classroom</h2></div><p>الطالب يكتشف المدرس ويتابعه ويحجز ويدفع، والمدرس يسوق لنفسه وينشر كورساته ويقدم جلساته ويسحب أرباحه، والإدارة تتحكم في المدفوعات والعمولات والموافقات والمحتوى من Command Center واحدة.</p></div></section>
    <section className="section container" id="teachers"><div className="section-heading"><div><span className="eyebrow">Top Rated</span><h2>المدرسون الأعلى تقييمًا</h2></div><Link to="/login">عرض كل المدرسين ←</Link></div>{teachers.length?<div className="teachers-grid">{teachers.map(t=><TeacherCard key={t.id} teacher={t}/>)}</div>:<div className="empty-state glass-card">سيظهر المدرسون الموثقون هنا بعد تشغيل الـBackend وإضافة البيانات.</div>}</section>
    <section className="section section-soft" id="features"><div className="container"><div className="section-heading centered"><div><span className="eyebrow">منظومة واحدة</span><h2>كل ما تحتاجه العملية التعليمية</h2></div></div><div className="feature-grid">{[['🎥','فصل افتراضي متقدم','فيديو، محادثة، مشاركون، مشاركة شاشة وسبورة تفاعلية.'],['🖊️','Smart Whiteboard','أقلام وأشكال وخلفيات ومؤقت ومكافآت وألعاب صفية.'],['📝','LMS وواجبات','واجبات، تسليم، تصحيح، اختبارات وتتبع تقدم.'],['💳','مدفوعات ومحافظ','حجز ودفع وسحب أرباح وعمولة منصة قابلة للتتبع.'],['🔗','صفحة عامة لكل مدرس','Bio link لعرض الكورسات والجلسات والإعلانات والمتابعة.'],['🛡️','حماية المحتوى','Watermark ديناميكي ومراقبة الوصول للمحتوى والجلسات.']].map(([i,t,p])=><article className="feature-card glass-card" key={t}><span>{i}</span><h3>{t}</h3><p>{p}</p></article>)}</div></div></section>
    <footer className="footer"><div className="container"><Logo light/><p>© 2026 EduNexus V3</p></div></footer>
  </div>
}
