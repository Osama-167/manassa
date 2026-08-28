export default function Logo({ light = false }) {
  return <div className={`brand ${light ? 'brand-light' : ''}`}>
    <div className="brand-mark">E</div>
    <div><strong>EduNexus</strong><small>Learn · Connect · Grow</small></div>
  </div>;
}
