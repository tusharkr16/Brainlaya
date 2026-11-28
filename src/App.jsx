import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Programs from './components/Programs'
import WhyChoose from './components/WhyChoose'
import Journey from './components/Journey'
import PopularCourses from './components/PopularCourses'
import Testimonials from './components/Testimonials'
import TeachersStrip from './components/TeachersStrip'
import Footer from './components/Footer'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import Mentors from './pages/Mentors'
import MentorProfile from './pages/MentorProfile'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ProtectedRoute from './components/ProtectedRoute'
import ProfilePage from './pages/ProfilePage'

import TeacherDashboard from './pages/TeacherDashboard'
import TeacherCourses from './pages/TeacherCourses'
import CreateCourse from './pages/CreateCourse'
import TeacherCourseManage from './pages/TeacherCourseManage'
import TeacherCoursePreview from './pages/TeacherCoursePreview'

import StudentDashboard from './pages/StudentDashboard'
import StudentCourses from './pages/StudentCourses'
import StudentCourseLearn from './pages/StudentCourseLearn'
import StudentSchedule from './pages/StudentSchedule'
import StudentNotifications from './pages/StudentNotifications'
import StudentCertificates from './pages/StudentCertificates'
import SettingsPage from './pages/SettingsPage'
import HelpPage from './pages/HelpPage'

import AdminDashboard from './pages/AdminDashboard'
import AdminPendingCourses from './pages/AdminPendingCourses'
import AdminCourses from './pages/AdminCourses'
import AdminCourseDetail from './pages/AdminCourseDetail'
import AdminUsers from './pages/AdminUsers'
import AdminAuditLog from './pages/AdminAuditLog'
import AdminSchedule from './pages/AdminSchedule'
import Checkout from './pages/Checkout'
import StudentSaved from './pages/StudentSaved'
import StudentPurchases from './pages/StudentPurchases'

function Landing() {
  return (
    <>
      <Hero />
      <Programs />
      <WhyChoose />
      <Journey />
      <PopularCourses />
      <TeachersStrip />
      <Testimonials />
    </>
  )
}

function App() {
  const { pathname } = useLocation()
  const isDashboard = /^\/(teacher|student|admin)(\/|$)/.test(pathname)

  return (
    <>
      {!isDashboard && <Navbar />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<CourseDetail />} />
        <Route path="/mentors" element={<Mentors />} />
        <Route path="/users/:id" element={<MentorProfile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/courses" element={<ProtectedRoute roles={['teacher']}><TeacherCourses /></ProtectedRoute>} />
        <Route path="/teacher/courses/new" element={<ProtectedRoute roles={['teacher']}><CreateCourse /></ProtectedRoute>} />
        <Route path="/teacher/courses/:id" element={<ProtectedRoute roles={['teacher']}><TeacherCourseManage /></ProtectedRoute>} />
        <Route path="/teacher/courses/:id/preview" element={<ProtectedRoute roles={['teacher']}><TeacherCoursePreview /></ProtectedRoute>} />
        <Route path="/teacher/profile" element={<ProtectedRoute roles={['teacher']}><ProfilePage /></ProtectedRoute>} />

        <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/courses" element={<ProtectedRoute roles={['student']}><StudentCourses /></ProtectedRoute>} />
        <Route path="/student/courses/:id" element={<ProtectedRoute roles={['student']}><StudentCourseLearn /></ProtectedRoute>} />
        <Route path="/student/schedule" element={<ProtectedRoute roles={['student']}><StudentSchedule /></ProtectedRoute>} />
        <Route path="/student/notifications" element={<ProtectedRoute roles={['student']}><StudentNotifications /></ProtectedRoute>} />
        <Route path="/checkout/:id" element={<ProtectedRoute roles={['student']}><Checkout /></ProtectedRoute>} />
        <Route path="/student/saved" element={<ProtectedRoute roles={['student']}><StudentSaved /></ProtectedRoute>} />
        <Route path="/student/purchases" element={<ProtectedRoute roles={['student']}><StudentPurchases /></ProtectedRoute>} />
        <Route path="/teacher/schedule" element={<ProtectedRoute roles={['teacher']}><AdminSchedule /></ProtectedRoute>} />
        <Route path="/student/certificates" element={<ProtectedRoute roles={['student']}><StudentCertificates /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute roles={['student']}><ProfilePage /></ProtectedRoute>} />
        <Route path="/student/settings" element={<ProtectedRoute roles={['student']}><SettingsPage /></ProtectedRoute>} />
        <Route path="/student/help" element={<ProtectedRoute roles={['student']}><HelpPage /></ProtectedRoute>} />

        <Route path="/teacher/settings" element={<ProtectedRoute roles={['teacher']}><SettingsPage /></ProtectedRoute>} />
        <Route path="/teacher/help" element={<ProtectedRoute roles={['teacher']}><HelpPage /></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/schedule" element={<ProtectedRoute roles={['admin']}><AdminSchedule /></ProtectedRoute>} />
        <Route path="/admin/courses/pending" element={<ProtectedRoute roles={['admin']}><AdminPendingCourses /></ProtectedRoute>} />
        <Route path="/admin/courses" element={<ProtectedRoute roles={['admin']}><AdminCourses /></ProtectedRoute>} />
        <Route path="/admin/courses/:id" element={<ProtectedRoute roles={['admin']}><AdminCourseDetail /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/audit-log" element={<ProtectedRoute roles={['admin']}><AdminAuditLog /></ProtectedRoute>} />
      </Routes>
      {!isDashboard && <Footer />}
    </>
  )
}

export default App
