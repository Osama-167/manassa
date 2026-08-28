import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { bookingsApi, paymentsApi } from '../services/api';
import { formatDate, formatTime, money } from '../utils/adapters';

const statusLabel={pending_payment:'بانتظار الدفع',confirmed:'مؤكد',cancelled:'ملغي',completed:'مكتمل',refunded:'مسترد'};
export default function BookingsPage(){
  const [bookings,setBookings]=useState([]);const [error,setError]=useState('');const [busy,setBusy]=useState('');
  const load=()=>bookingsApi.mine().then(r=>setBookings(r.bookings||[])).catch(e=>setError(e.message));
  useEffect(()=>{load()},[]);
  const pay=async booking=>{setBusy(booking._id);try{const checkout=await paymentsApi.checkout(booking._id,'mock');window.location.assign(checkout.checkoutUrl)}catch(e){setError(e.message)}finally{setBusy('')}};
  return <><PageHeader title="حجوزاتي" subtitle="إدارة الجلسات المباشرة والمدفوعات القادمة."/>{error&&<div className="form-error">{error}</div>}<section className="panel glass-card"><div className="simple-table booking-table"><div className="table-row table-head"><span>التاريخ</span><span>الموعد</span><span>الحصة</span><span>المدرس</span><span>الحالة / الإجراء</span></div>{bookings.map(b=><div className="table-row" key={b._id}><span>{formatDate(b.session?.startsAt)}</span><span>{formatTime(b.session?.startsAt)}</span><span><b>{b.session?.title||'حصة'}</b><small>{money(b.subtotalCents,b.currency)}</small></span><span>{b.teacher?.name||'—'}</span><span>{b.status==='confirmed'?<Link className="btn btn-primary btn-sm" to={`/classroom?session=${b.session?._id||b.session}`}>دخول الفصل</Link>:b.status==='pending_payment'?<button className="btn btn-primary btn-sm" disabled={busy===b._id} onClick={()=>pay(b)}>{busy===b._id?'جاري...':'إكمال الدفع'}</button>:<span className="status wait">{statusLabel[b.status]||b.status}</span>}</span></div>)}</div>{!bookings.length&&<div className="empty-state">لا توجد حجوزات بعد. اختر مدرسًا واحجز أول جلسة.</div>}</section></>}
