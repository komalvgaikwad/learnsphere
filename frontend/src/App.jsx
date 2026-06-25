import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage      from './pages/auth/Login';
import RegisterPage   from './pages/auth/Register';
import HomePage       from './pages/Home';
import CoursesPage    from './pages/Courses';
import CourseDetail   from './pages/CourseDetail';
import Dashboard      from './pages/student/Dashboard';
import LearnPage      from './pages/student/Learn';
import Certificates   from './pages/student/Certificates';
import InstructorDash from './pages/instructor/Dashboard';
import MyCourses      from './pages/instructor/MyCourses';
import CourseBuilder  from './pages/instructor/CourseBuilder';
import AdminDash      from './pages/admin/Dashboard';
import AdminUsers     from './pages/admin/Users';

function PrivateRoute({ children, roles }) {
  const { user, isAuth } = useAuth();
  if (!isAuth) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/"               element={<HomePage />} />
        <Route path="/courses"        element={<CoursesPage />} />
        <Route path="/courses/:slug"  element={<CourseDetail />} />
        <Route path="/login"          element={<LoginPage />} />
        <Route path="/register"       element={<RegisterPage />} />

        {/* Student */}
        <Route path="/dashboard"      element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/learn/:courseId" element={<PrivateRoute><LearnPage /></PrivateRoute>} />
        <Route path="/certificates"   element={<PrivateRoute><Certificates /></PrivateRoute>} />

        {/* Instructor */}
        <Route path="/instructor"              element={<PrivateRoute roles={['instructor','admin']}><InstructorDash /></PrivateRoute>} />
        <Route path="/instructor/courses"      element={<PrivateRoute roles={['instructor','admin']}><MyCourses /></PrivateRoute>} />
        <Route path="/instructor/courses/:id"  element={<PrivateRoute roles={['instructor','admin']}><CourseBuilder /></PrivateRoute>} />

        {/* Admin */}
        <Route path="/admin"          element={<PrivateRoute roles={['admin']}><AdminDash /></PrivateRoute>} />
        <Route path="/admin/users"    element={<PrivateRoute roles={['admin']}><AdminUsers /></PrivateRoute>} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AuthProvider>
  );
}
