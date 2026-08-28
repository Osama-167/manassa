import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';
import { adminApi } from '../services/api';
import { money } from '../utils/adapters';

export default function AdminDashboard(){
  const [data,setData]=useState(null);const [error,setError]=useState('');
  useEffect(()=>{adminApi.dashboard().then(setData).catch(e=>setError(e.message))},[]);
  return <><PageHeader title="Command Center" subtitle="تشغيل المنصة والمستخدمون والمدفوعات والعمولات من MongoDB."/>{error&&<div className="form-error">{error}</div>}{data?<><div className="stats-grid"><StatCard icon="👤" label="الطلاب" value={String(data.students)}/><StatCard icon="🧑‍🏫" label="المدرسون" value={String(data.teachers)} note={`${data.pendingTeachers} بانتظار المراجعة`} tone="blue"/><StatCard icon="💳" label="GMV" value={money(data.gmvCents,data.currency)} note="من الـLedger" tone="green"/><StatCard icon="🏦" label="عمولة المنصة" value={money(data.platformRevenueCents,data.currency)} note={`${(data.commissionBps/100).toFixed(2)}%`} tone="amber"/></div><div className="dashboard-grid admin-grid"><section className="panel glass-card"><div className="panel-head"><h3>Platform Finance</h3></div><div className="health-list"><div><span>Teacher earnings</span><b>{money(data.teacherEarningsCents,data.currency)}</b><i className="ok"/></div><div><span>Pending withdrawals</span><b>{data.pendingWithdrawals}</b><i className={data.pendingWithdrawals?'warn':'ok'}/></div><div><span>Live classes</span><b>{data.liveClasses}</b><i className="ok"/></div></div></section><section className="panel glass-card"><div className="panel-head"><h3>Teacher approvals</h3></div><div className="wallet-balance"><span>بانتظار مراجعة الإدارة</span><strong>{data.pendingTeachers}</strong><small>راجع صفحة المدرسين والموافقات.</small></div></section></div></>:<div className="empty-state glass-card">جاري تحميل بيانات الإدارة...</div>}</>}
