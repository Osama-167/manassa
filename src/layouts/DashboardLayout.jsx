import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const menus = {
  student: [
    ['⌂','الرئيسية','/student'],['🧑‍🏫','اكتشف المدرسين','/student/teachers'],['📣','الإعلانات','/student/announcements'],['📅','حجوزاتي','/student/bookings'],['🎓','كورساتي','/student/courses'],['📝','الواجبات','/student/assignments'],['📚','المكتبة','/student/library'],['🏆','لوحة الصدارة','/student/leaderboard'],['💳','المحفظة والمدفوعات','/student/wallet']
  ],
  teacher: [
    ['⌂','الرئيسية','/teacher'],['🔗','صفحتي العامة','/teacher/profile'],['📣','إعلاناتي','/teacher/announcements'],['🎓','الكورسات','/teacher/courses'],['📅','الحصص والجلسات','/teacher/sessions'],['📝','الواجبات والتصحيح','/teacher/assignments'],['✨','AI Studio','/teacher/ai-studio'],['🖊️','Whiteboard Studio','/teacher/whiteboard'],['👥','طلابي','/teacher/students'],['📚','مكتبة المحتوى','/teacher/library'],['💰','الأرباح والسحب','/teacher/earnings'],['🛡️','حماية المحتوى','/teacher/security']
  ],
  admin: [
    ['⌂','Command Center','/admin'],['👥','المستخدمون','/admin/users'],['🧑‍🏫','المدرسون والموافقات','/admin/teachers'],['🎓','الكورسات والمحتوى','/admin/courses'],['💳','المعاملات','/admin/transactions'],['🏦','طلبات السحب','/admin/withdrawals'],['📈','العمولات والأرباح','/admin/commissions'],['🛡️','الثقة والأمان','/admin/security']
  ]
};

const labels = { student: 'طالب', teacher: 'مدرس', admin: 'Admin' };

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/'); };
  return <div className="dashboard-shell" dir="rtl">
    <aside className="sidebar">
      <Logo light />
      <div className="role-chip">{labels[role]}</div>
      <nav>{menus[role].map(([icon,label,to]) => <NavLink key={to} to={to} end={to===`/${role}`} className={({isActive})=>isActive?'active':''}><span>{icon}</span>{label}</NavLink>)}</nav>
      <button className="sidebar-logout" onClick={signOut}>↪ تسجيل الخروج</button>
    </aside>
    <div className="dashboard-main">
      <header className="topbar">
        <div><span className="muted">مرحبًا بك في EduNexus</span><h2>{user?.name}</h2></div>
        <div className="topbar-actions">
          {role !== 'admin' && <button className="btn btn-live" onClick={()=>navigate('/classroom')}>● الفصل المباشر</button>}
          <button className="icon-btn" title="الإشعارات">🔔<i></i></button><div className="mini-avatar">{user?.name?.replace('أ. ','').charAt(0)}</div>
        </div>
      </header>
      <main className="dashboard-content"><Outlet/></main>
    </div>
  </div>;
}
