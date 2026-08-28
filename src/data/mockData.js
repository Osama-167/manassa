export const teachers = [
  { id: 1, name: 'أ. سارة أحمد', handle: '@SarahMath', subject: 'الرياضيات', specialty: 'ثانوية عامة و SAT', rating: 4.9, reviews: 432, students: 1240, followers: 18600, price: 180, image: 'https://i.pravatar.cc/300?img=47', badge: 'الأعلى تقييمًا', verified: true, bio: 'أبسط الرياضيات خطوة بخطوة مع تدريب عملي ومراجعات مباشرة.', next: 'اليوم 8:30 م' },
  { id: 2, name: 'م. يوسف خالد', handle: '@YoussefCodes', subject: 'البرمجة', specialty: 'JavaScript & React', rating: 4.8, reviews: 318, students: 970, followers: 12100, price: 220, image: 'https://i.pravatar.cc/300?img=12', badge: 'الأكثر حجزًا', verified: true, bio: 'تعلم البرمجة بمشاريع حقيقية من أول سطر كود حتى بناء تطبيق كامل.', next: 'غدًا 6:00 م' },
  { id: 3, name: 'د. منى علي', handle: '@MonaBiology', subject: 'الأحياء', specialty: 'أحياء وعلوم', rating: 4.9, reviews: 287, students: 850, followers: 9800, price: 200, image: 'https://i.pravatar.cc/300?img=32', badge: 'مميز', verified: true, bio: 'شرح بصري وتفاعلي للعلوم مع بنك أسئلة واختبارات بعد كل وحدة.', next: 'السبت 7:00 م' },
  { id: 4, name: 'أ. كريم حسن', handle: '@KarimEnglish', subject: 'اللغة الإنجليزية', specialty: 'Conversation & IELTS', rating: 4.7, reviews: 224, students: 730, followers: 7600, price: 160, image: 'https://i.pravatar.cc/300?img=13', badge: 'موصى به', verified: false, bio: 'محادثة وقواعد وتأسيس بمحتوى خفيف وتدريب مستمر.', next: 'الأحد 5:30 م' }
];

export const announcements = [
  { id: 1, teacherId: 1, teacher: 'أ. سارة أحمد', title: 'مراجعة ليلة الامتحان', body: 'جلسة مركزة على أهم أفكار الجبر وحل نماذج متوقعة.', time: 'اليوم، 8:30 م', tag: 'Live' },
  { id: 2, teacherId: 2, teacher: 'م. يوسف خالد', title: 'React للمبتدئين', body: 'فتح التسجيل في دفعة جديدة مع مشروع عملي كامل.', time: 'غدًا، 6:00 م', tag: 'Course' },
  { id: 3, teacherId: 3, teacher: 'د. منى علي', title: 'حل بنك الأسئلة', body: 'لقاء مباشر لشرح الأسئلة الصعبة في الوراثة.', time: 'السبت، 7:00 م', tag: 'Revision' }
];

export const courses = [
  { id: 1, title: 'أساسيات React JS', teacher: 'م. يوسف خالد', lessons: 18, price: 950, progress: 42, students: 320, rating: 4.9, status: 'نشط' },
  { id: 2, title: 'رياضيات الثانوية العامة', teacher: 'أ. سارة أحمد', lessons: 24, price: 1200, progress: 68, students: 418, rating: 4.9, status: 'نشط' },
  { id: 3, title: 'الأحياء الحديثة', teacher: 'د. منى علي', lessons: 16, price: 820, progress: 15, students: 178, rating: 4.7, status: 'نشط' }
];

export const assignments = [
  { id: 1, title: 'واجب الجبر — الدوال', course: 'رياضيات الثانوية العامة', due: 'غدًا 11:59 م', state: 'مفتوح', submitted: 24, total: 32 },
  { id: 2, title: 'React Components Challenge', course: 'أساسيات React JS', due: '2 سبتمبر', state: 'قيد الحل', submitted: 18, total: 25 },
  { id: 3, title: 'اختبار الوراثة القصير', course: 'الأحياء الحديثة', due: '5 سبتمبر', state: 'جديد', submitted: 11, total: 29 }
];

export const libraryItems = [
  { id: 1, type: 'PDF', title: 'ملخص قوانين الجبر', meta: '14 صفحة · 2.4 MB', icon: '📕' },
  { id: 2, type: 'Slides', title: 'React State & Props', meta: '32 شريحة · 5.1 MB', icon: '📊' },
  { id: 3, type: 'Video', title: 'مراجعة الوراثة المسجلة', meta: '42 دقيقة · HD', icon: '🎬' },
  { id: 4, type: 'Worksheet', title: 'تدريب IELTS Reading', meta: '10 تمارين', icon: '📝' }
];

export const leaderboard = [
  { rank: 1, name: 'مريم خالد', points: 2480, badge: '🏆' },
  { rank: 2, name: 'عمر محمد', points: 2310, badge: '🥈' },
  { rank: 3, name: 'نور أحمد', points: 2190, badge: '🥉' },
  { rank: 4, name: 'علي حسن', points: 2015, badge: '⭐' }
];
