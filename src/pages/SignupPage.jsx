import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = params.get('role') === 'teacher' ? 'teacher' : 'student';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: initialRole });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={`/${user.role}`} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('كلمتا المرور غير متطابقتين.');
    if (form.password.length < 8) return setError('كلمة المرور يجب ألا تقل عن 8 أحرف.');
    setBusy(true);
    try {
      const created = await register({ name: form.name, email: form.email, password: form.password, role: form.role });
      navigate(`/${created.role}`, { replace: true });
    } catch (err) {
      setError(err.message === 'Email already registered' ? 'هذا البريد مسجل بالفعل.' : err.message);
    } finally { setBusy(false); }
  };

  return <div className="auth-page" dir="rtl">
    <section className="auth-aside"><Logo light/><div><span className="eyebrow light">Join EduNexus</span><h1>ابدأ كطالب أو انضم كمدرس.</h1><p>التسجيل العام متاح للطلاب والمدرسين فقط. حسابات الإدارة يتم إنشاؤها من النظام وليست متاحة للتسجيل العام.</p></div><small>Student & Teacher onboarding</small></section>
    <section className="auth-panel"><Link to="/" className="back-link">← العودة للرئيسية</Link><div className="auth-box"><h2>إنشاء حساب</h2><p className="muted">اختر نوع الحساب ثم أكمل البيانات.</p>{error&&<div className="form-error">{error}</div>}<form onSubmit={submit}>
      <label>نوع الحساب</label><div className="role-switch signup-role-switch">{[['student','🎓 طالب'],['teacher','🧑‍🏫 مدرس']].map(([role,label])=><button type="button" key={role} className={form.role===role?'selected':''} onClick={()=>setForm({...form,role})}>{label}</button>)}</div>
      <label>الاسم</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="الاسم الكامل"/>
      <label>البريد الإلكتروني</label><input type="email" required autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="name@example.com"/>
      <label>كلمة المرور</label><input type="password" required minLength="8" autoComplete="new-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="8 أحرف على الأقل"/>
      <label>تأكيد كلمة المرور</label><input type="password" required minLength="8" autoComplete="new-password" value={form.confirmPassword} onChange={e=>setForm({...form,confirmPassword:e.target.value})} placeholder="أعد كتابة كلمة المرور"/>
      <button className="btn btn-primary btn-lg btn-full" disabled={busy}>{busy?'جاري إنشاء الحساب...':'إنشاء الحساب'}</button>
    </form><p className="auth-switch-text">لديك حساب بالفعل؟ <Link to="/login">تسجيل الدخول</Link></p></div></section>
  </div>;
}
