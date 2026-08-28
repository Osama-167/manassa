import { Link } from 'react-router-dom';

export default function TeacherCard({ teacher, onFollow, followed = false }) {
  return <article className="teacher-card glass-card">
    <div className="teacher-cover"></div>
    <img src={teacher.image} alt={teacher.name} className="teacher-avatar" />
    <span className="teacher-badge">{teacher.badge}</span>
    <div className="teacher-card-body">
      <div className="verified-title"><h3>{teacher.name}</h3>{teacher.verified && <span title="حساب موثق">✓</span>}</div>
      <p>{teacher.subject} · {teacher.specialty}</p>
      <div className="teacher-meta"><span>⭐ {teacher.rating || 'جديد'}</span><span>{teacher.followers.toLocaleString('ar-EG')} متابع</span></div>
      <div className="teacher-card-footer">
        <strong>{teacher.price} ج.م / حصة</strong>
        <div className="card-actions">
          <Link className="btn btn-ghost btn-sm" to={`/teacher-profile/${teacher.id}`}>الملف</Link>
          {onFollow && <button className={followed ? 'btn btn-soft btn-sm' : 'btn btn-primary btn-sm'} onClick={() => onFollow(teacher.id)}>{followed ? 'متابَع ✓' : 'متابعة'}</button>}
        </div>
      </div>
    </div>
  </article>;
}
