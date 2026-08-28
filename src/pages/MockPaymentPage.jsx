import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { paymentsApi } from '../services/api';
import { money } from '../utils/adapters';

export default function MockPaymentPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const attemptId = params.get('attempt');
  const [attempt, setAttempt] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');

  useEffect(()=>{
    if (!attemptId) { setError('معرّف عملية الدفع غير موجود.'); setState('error'); return; }
    paymentsApi.attempt(attemptId).then(({attempt})=>{setAttempt(attempt);setState('ready')}).catch(err=>{setError(err.message);setState('error')});
  },[attemptId]);

  const complete = async (success) => {
    if (!attempt) return;
    setState('processing');
    try {
      await paymentsApi.mockComplete({
        eventId: `frontend-${attemptId}-${Date.now()}`,
        transactionId: `mock_tx_${Date.now()}`,
        intentId: attempt.providerIntentId,
        success,
        amountCents: attempt.amountCents,
        currency: attempt.currency
      });
      setState(success ? 'success' : 'failed');
      if (success) setTimeout(()=>navigate('/student/bookings', {replace:true}), 900);
    } catch (err) { setError(err.message); setState('error'); }
  };

  return <div className="payment-page" dir="rtl"><div className="payment-card glass-card"><span className="eyebrow">Mock Payment Gateway</span><h1>اختبار الدفع</h1>
    {state==='loading'&&<p>جاري تحميل عملية الدفع...</p>}
    {attempt&&<><div className="checkout-price">{money(attempt.amountCents,attempt.currency)}</div><p className="muted">هذه صفحة اختبار محلية. عند تفعيل Paymob سيتم استبدالها بصفحة الدفع الحقيقية.</p></>}
    {state==='ready'&&<div className="payment-actions"><button className="btn btn-primary btn-full" onClick={()=>complete(true)}>محاكاة دفع ناجح ✓</button><button className="btn btn-soft btn-full" onClick={()=>complete(false)}>محاكاة عملية مرفوضة</button></div>}
    {state==='processing'&&<p>جاري تأكيد العملية مع الـBackend...</p>}
    {state==='success'&&<div className="success-state"><div>✓</div><h2>تم تأكيد الدفع</h2><p>سيتم تحويلك إلى حجوزاتك.</p></div>}
    {state==='failed'&&<div className="form-error">تم تسجيل العملية كعملية دفع فاشلة.</div>}
    {state==='error'&&<div className="form-error">{error}</div>}
    <Link to="/student/bookings" className="text-btn">العودة إلى الحجوزات</Link>
  </div></div>;
}
