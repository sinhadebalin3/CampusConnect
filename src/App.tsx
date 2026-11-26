import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ToastProvider } from './components/ui/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AboutPage } from './pages/AboutPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { ExploreEventsPage } from './pages/ExploreEventsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SetupGuidePage } from './pages/SetupGuidePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ClubDashboardPage } from './pages/club/ClubDashboardPage';
import { SavedEventsPage } from './pages/student/SavedEventsPage';
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#10243E]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/events" element={<ExploreEventsPage />} />
                <Route path="/events/:id" element={<EventDetailsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/setup" element={<SetupGuidePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Student Routes */}
                <Route
                  path="/saved"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <SavedEventsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <StudentDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Club Member Route */}
                <Route
                  path="/club"
                  element={
                    <ProtectedRoute allowedRoles={['club_member']}>
                      <ClubDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Route */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
