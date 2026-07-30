import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Assistant from './pages/Assistant';
import AdminDepartments from './pages/admin/AdminDepartments';
import AdminUsers from './pages/admin/AdminUsers';
import AdminPolicies from './pages/admin/AdminPolicies';
import AdminQR from './pages/admin/AdminQR';
import AdminNFC from './pages/admin/AdminNFC';
import AdminAudit from './pages/admin/AdminAudit';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import FacultySessions from './pages/faculty/FacultySessions';
import FacultyLive from './pages/faculty/FacultyLive';
import FacultyExceptions from './pages/faculty/FacultyExceptions';
import FacultyReports from './pages/faculty/FacultyReports';
import StudentIDCard from './pages/student/StudentIDCard';
import StudentMyQR from './pages/student/StudentMyQR';
import StudentVerify from './pages/student/StudentVerify';
import StudentHistory from './pages/student/StudentHistory';
import StudentLeave from './pages/student/StudentLeave';
import StudentNotifications from './pages/student/StudentNotifications';
import StudentFace from './pages/student/StudentFace';
import SuperOrganizations from './pages/superadmin/SuperOrganizations';
import SuperSubscriptions from './pages/superadmin/SuperSubscriptions';
import SuperSystem from './pages/superadmin/SuperSystem';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/assistant" element={<Assistant />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            <Route element={<ProtectedRoute roles={['admin', 'superadmin']}><Layout /></ProtectedRoute>}>
              <Route path="/admin/departments" element={<AdminDepartments />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/policies" element={<AdminPolicies />} />
              <Route path="/admin/qr" element={<AdminQR />} />
              <Route path="/admin/nfc" element={<AdminNFC />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
              <Route path="/admin/audit" element={<AdminAudit />} />
            </Route>

            <Route element={<ProtectedRoute roles={['faculty', 'admin']}><Layout /></ProtectedRoute>}>
              <Route path="/faculty/sessions" element={<FacultySessions />} />
              <Route path="/faculty/live" element={<FacultyLive />} />
              <Route path="/faculty/exceptions" element={<FacultyExceptions />} />
              <Route path="/faculty/reports" element={<FacultyReports />} />
            </Route>

            <Route element={<ProtectedRoute roles={['student']}><Layout /></ProtectedRoute>}>
              <Route path="/student/id-card" element={<StudentIDCard />} />
              <Route path="/student/my-qr" element={<StudentMyQR />} />
              <Route path="/student/verify" element={<StudentVerify />} />
              <Route path="/student/history" element={<StudentHistory />} />
              <Route path="/student/leave" element={<StudentLeave />} />
              <Route path="/student/notifications" element={<StudentNotifications />} />
              <Route path="/student/face" element={<StudentFace />} />
            </Route>

            <Route element={<ProtectedRoute roles={['superadmin']}><Layout /></ProtectedRoute>}>
              <Route path="/super/organizations" element={<SuperOrganizations />} />
              <Route path="/super/subscriptions" element={<SuperSubscriptions />} />
              <Route path="/super/system" element={<SuperSystem />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
