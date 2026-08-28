import { Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import MockPaymentPage from './pages/MockPaymentPage';
import DashboardLayout from './layouts/DashboardLayout';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import TeachersPage from './pages/TeachersPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import BookingsPage from './pages/BookingsPage';
import StudentCoursesPage from './pages/StudentCoursesPage';
import AssignmentsPage from './pages/AssignmentsPage';
import LibraryPage from './pages/LibraryPage';
import LeaderboardPage from './pages/LeaderboardPage';
import WalletPage from './pages/WalletPage';
import ClassroomPage from './pages/ClassroomPage';
import TeacherPublicProfile from './pages/TeacherPublicProfile';
import TeacherProfileManager from './pages/TeacherProfileManager';
import TeacherAnnouncementsPage from './pages/TeacherAnnouncementsPage';
import TeacherCoursesPage from './pages/TeacherCoursesPage';
import SessionsPage from './pages/SessionsPage';
import AIStudioPage from './pages/AIStudioPage';
import WhiteboardStudioPage from './pages/WhiteboardStudioPage';
import TeacherStudentsPage from './pages/TeacherStudentsPage';
import EarningsPage from './pages/EarningsPage';
import SecurityPage from './pages/SecurityPage';
import AdminSectionPage from './pages/AdminSectionPage';
import GenericPage from './pages/GenericPage';
import { useAuth } from './context/AuthContext';

function Authenticated({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="route-loading">جاري التحقق من الجلسة...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Protected({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="route-loading">جاري التحقق من الجلسة...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}

export default function App(){return <Routes>
  <Route path="/" element={<LandingPage/>}/>
  <Route path="/login" element={<LoginPage/>}/>
  <Route path="/signup" element={<SignupPage/>}/>
  <Route path="/teacher-profile/:id" element={<TeacherPublicProfile/>}/>
  <Route path="/payment/mock" element={<Protected role="student"><MockPaymentPage/></Protected>}/>
  <Route path="/classroom" element={<Authenticated><ClassroomPage/></Authenticated>}/>

  <Route path="/student" element={<Protected role="student"><DashboardLayout role="student"/></Protected>}>
    <Route index element={<StudentDashboard/>}/>
    <Route path="teachers" element={<TeachersPage/>}/>
    <Route path="announcements" element={<AnnouncementsPage/>}/>
    <Route path="bookings" element={<BookingsPage/>}/>
    <Route path="courses" element={<StudentCoursesPage/>}/>
    <Route path="assignments" element={<AssignmentsPage/>}/>
    <Route path="library" element={<LibraryPage/>}/>
    <Route path="leaderboard" element={<LeaderboardPage/>}/>
    <Route path="wallet" element={<WalletPage/>}/>
  </Route>

  <Route path="/teacher" element={<Protected role="teacher"><DashboardLayout role="teacher"/></Protected>}>
    <Route index element={<TeacherDashboard/>}/>
    <Route path="profile" element={<TeacherProfileManager/>}/>
    <Route path="announcements" element={<TeacherAnnouncementsPage/>}/>
    <Route path="courses" element={<TeacherCoursesPage/>}/>
    <Route path="sessions" element={<SessionsPage/>}/>
    <Route path="assignments" element={<AssignmentsPage teacher/>}/>
    <Route path="ai-studio" element={<AIStudioPage/>}/>
    <Route path="whiteboard" element={<WhiteboardStudioPage/>}/>
    <Route path="students" element={<TeacherStudentsPage/>}/>
    <Route path="library" element={<LibraryPage teacher/>}/>
    <Route path="earnings" element={<EarningsPage/>}/>
    <Route path="security" element={<SecurityPage/>}/>
  </Route>

  <Route path="/admin" element={<Protected role="admin"><DashboardLayout role="admin"/></Protected>}>
    <Route index element={<AdminDashboard/>}/>
    <Route path="users" element={<AdminSectionPage type="users"/>}/>
    <Route path="teachers" element={<AdminSectionPage type="teachers"/>}/>
    <Route path="courses" element={<AdminSectionPage type="courses"/>}/>
    <Route path="transactions" element={<AdminSectionPage type="transactions"/>}/>
    <Route path="withdrawals" element={<AdminSectionPage type="withdrawals"/>}/>
    <Route path="commissions" element={<AdminSectionPage type="commissions"/>}/>
    <Route path="security" element={<SecurityPage admin/>}/>
    <Route path="*" element={<GenericPage title="Admin Module"/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/" replace/>}/>
</Routes>}
