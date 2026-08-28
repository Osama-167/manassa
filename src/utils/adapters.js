export function normalizeUser(user) {
  if (!user) return null;
  return { ...user, id: user.id || user._id };
}

export function normalizeTeacher(profile) {
  const user = profile?.user || {};
  const id = user._id || user.id || profile?.userId || profile?._id;
  const subject = profile?.subjects?.[0] || 'مدرس EduNexus';
  const specialty = profile?.subjects?.slice(1).join(' · ') || profile?.grades?.join(' · ') || 'تعليم مباشر';
  return {
    id,
    name: user.name || 'مدرس EduNexus',
    handle: `@${(user.name || 'teacher').replace(/\s+/g, '')}`,
    subject,
    specialty,
    rating: Number(profile?.rating || 0),
    reviews: Number(profile?.ratingCount || 0),
    students: Number(profile?.studentsCount || 0),
    followers: Array.isArray(profile?.followers) ? profile.followers.length : Number(profile?.followersCount || 0),
    price: Number(profile?.hourlyPrice || 0),
    image: user.avatarUrl || `https://ui-avatars.com/api/?background=0D6EFD&color=fff&name=${encodeURIComponent(user.name || 'Teacher')}`,
    badge: profile?.verified ? 'موثق' : 'مدرس جديد',
    verified: Boolean(profile?.verified),
    bio: profile?.bio || 'مدرس على منصة EduNexus.',
    next: profile?.next || 'راجع المواعيد المتاحة',
    raw: profile
  };
}

export function money(cents = 0, currency = 'EGP') {
  const value = Number(cents || 0) / 100;
  return new Intl.NumberFormat('ar-EG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
}

export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium' }).format(new Date(value));
}

export function formatTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}
