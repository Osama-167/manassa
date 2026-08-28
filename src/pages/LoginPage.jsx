import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={`/${user.role}`} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const logged = await login(form);
      navigate(`/${logged.role}`, { replace: true });
    } catch (err) {
      setError(err.message === 'Invalid email or password' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : err.message);
    } finally { setBusy(false); }
  };

  return <div className="auth-page" dir="rtl">
    <section className="auth-aside"><Logo light/><div><span className="eyebrow light">EduNexus V3</span><h1>دخول واحد، والمنصة تعرف صلاحياتك.</h1><p>اكتب البريد وكلمة المرور فقط. نوع الحساب Student أو Teacher أو Admin محفوظ في قاعدة البيانات ويحدده الـBackend تلقائيًا.</p></div><small>Secure role-based authentication</small></section>
    <section className="auth-panel"><Link to="/" className="back-link">← العودة للرئيسية</Link><div className="auth-box"><h2>تسجيل الدخول</h2><p className="muted">لا تحتاج لاختيار نوع الحساب.</p>{error&&<div className="form-error">{error}</div>}<form onSubmit={submit}>
      <label>البريد الإلكتروني</label><input type="email" required autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="name@example.com"/>
      <label>كلمة المرور</label><input type="password" required minLength="8" autoComplete="current-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••••"/>
      <button className="btn btn-primary btn-lg btn-full" disabled={busy}>{busy?'جاري تسجيل الدخول...':'تسجيل الدخول'}</button>
    </form><p className="auth-switch-text">ليس لديك حساب؟ <Link to="/signup">إنشاء حساب جديد</Link></p></div></section>
  </div>;
}
