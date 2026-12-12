import { useCallback, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider } from './contexts/AuthContext';
import { SplashScreen } from './components/SplashScreen';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage'; const NotFoundPage = () => (<main className="mx-auto max-w-3xl px-4 py-20 text-center"><p className="text-6xl font-bold text-emerald-700">404</p><h1 className="mt-4 text-2xl font-bold">পৃষ্ঠাটি পাওয়া যায়নি</h1><p className="mt-2 text-slate-600">Page not found. আপনি যে পৃষ্ঠাটি খুঁজছেন তা নেই বা সরানো হয়েছে।</p><Link to="/" className="mt-6 inline-block rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white">হোমে ফিরুন / Back to home</Link></main>);
import { ModuleDetailPage } from './pages/ModuleDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'; import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { GramverseHomePage } from './pages/gramverse/GramverseHomePage';
import { GramverseDirectoryPage } from './pages/gramverse/GramverseDirectoryPage';
import { GramverseServicesPage } from './pages/gramverse/GramverseServicesPage';
import { GramverseCommunityPage } from './pages/gramverse/GramverseCommunityPage';
import { GramverseAgriculturePage } from './pages/gramverse/GramverseAgriculturePage';
import { ProbashiHomePage } from './pages/probashi/ProbashiHomePage';
import { ProbashiCountriesPage } from './pages/probashi/ProbashiCountriesPage';
import { ProbashiCountryDetailPage } from './pages/probashi/ProbashiCountryDetailPage';
import { ProbashiServicesPage } from './pages/probashi/ProbashiServicesPage';
import { ProbashiFamilySupportPage } from './pages/probashi/ProbashiFamilySupportPage';
import { ProbashiHelpPage } from './pages/probashi/ProbashiHelpPage';
import { PorashonaHomePage } from './pages/porashona/PorashonaHomePage';
import { PorashonaSubjectsPage } from './pages/porashona/PorashonaSubjectsPage';
import { PorashonaAiTutorPage } from './pages/porashona/PorashonaAiTutorPage';
import { PorashonaAssessmentsPage } from './pages/porashona/PorashonaAssessmentsPage';
import { PorashonaStudentPage } from './pages/porashona/PorashonaStudentPage';
import { PorashonaTeacherPage } from './pages/porashona/PorashonaTeacherPage';
import { PorashonaParentPage } from './pages/porashona/PorashonaParentPage';
import { PorashonaAdminPage } from './pages/porashona/PorashonaAdminPage';
import { DoctorKhanaHomePage } from './pages/doctor-khana/DoctorKhanaHomePage';
import { DoctorKhanaDoctorsPage } from './pages/doctor-khana/DoctorKhanaDoctorsPage';
import { DoctorKhanaFacilitiesPage } from './pages/doctor-khana/DoctorKhanaFacilitiesPage';
import { DoctorKhanaAppointmentsPage } from './pages/doctor-khana/DoctorKhanaAppointmentsPage';
import { DoctorKhanaTelemedicinePage } from './pages/doctor-khana/DoctorKhanaTelemedicinePage';
import { DoctorKhanaHealthInfoPage } from './pages/doctor-khana/DoctorKhanaHealthInfoPage';
import { DoctorKhanaEmergencyPage } from './pages/doctor-khana/DoctorKhanaEmergencyPage';
import { DoctorKhanaPatientPage } from './pages/doctor-khana/DoctorKhanaPatientPage';
import { DoctorKhanaAdminPage } from './pages/doctor-khana/DoctorKhanaAdminPage';
import { SearchPage } from './pages/SearchPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const SPLASH_SESSION_KEY = 'banglaverse_splash_seen';

function shouldShowInitialSplash(): boolean {
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(shouldShowInitialSplash);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const handleReplaySplash = useCallback(() => {
    setShowSplash(true);
  }, []);

  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          {showSplash && <SplashScreen onComplete={handleSplashComplete} />}

          <div className="flex min-h-screen flex-col bg-white text-slate-900">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#061428] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
            >
              Skip to main content
            </a>
            <Header />
            <main id="main-content" className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />

                {/* GRAMVERSE Integrated Module Routes */}
                <Route path="/modules/gramverse" element={<GramverseHomePage />} />
                <Route path="/modules/gramverse/directory" element={<GramverseDirectoryPage />} />
                <Route path="/modules/gramverse/services" element={<GramverseServicesPage />} />
                <Route path="/modules/gramverse/community" element={<GramverseCommunityPage />} />
                <Route path="/modules/gramverse/agriculture" element={<GramverseAgriculturePage />} />

                {/* Probashi Connect Integrated Module Routes */}
                <Route path="/modules/probashi-connect" element={<ProbashiHomePage />} />
                <Route path="/modules/probashi-connect/countries" element={<ProbashiCountriesPage />} />
                <Route
                  path="/modules/probashi-connect/country/:code"
                  element={<ProbashiCountryDetailPage />}
                />
                <Route path="/modules/probashi-connect/services" element={<ProbashiServicesPage />} />
                <Route
                  path="/modules/probashi-connect/family-support"
                  element={<ProbashiFamilySupportPage />}
                />
                <Route path="/modules/probashi-connect/help" element={<ProbashiHelpPage />} />

                {/* PORASHONA 360 Integrated AI Education Routes */}
                <Route path="/modules/porashona-360" element={<PorashonaHomePage />} />
                <Route path="/modules/porashona-360/subjects" element={<PorashonaSubjectsPage />} />
                <Route path="/modules/porashona-360/ai-tutor" element={<PorashonaAiTutorPage />} />
                <Route
                  path="/modules/porashona-360/assessments"
                  element={<PorashonaAssessmentsPage />}
                />
                <Route path="/modules/porashona-360/student" element={<PorashonaStudentPage />} />
                <Route path="/modules/porashona-360/teacher" element={<PorashonaTeacherPage />} />
                <Route path="/modules/porashona-360/parent" element={<PorashonaParentPage />} />
                <Route path="/modules/porashona-360/admin" element={<PorashonaAdminPage />} />

                {/* Digital Doctor Khana Integrated Healthcare Routes */}
                <Route path="/modules/digital-doctor-khana" element={<DoctorKhanaHomePage />} />
                <Route
                  path="/modules/digital-doctor-khana/doctors"
                  element={<DoctorKhanaDoctorsPage />}
                />
                <Route
                  path="/modules/digital-doctor-khana/facilities"
                  element={<DoctorKhanaFacilitiesPage />}
                />
                <Route
                  path="/modules/digital-doctor-khana/appointments"
                  element={<DoctorKhanaAppointmentsPage />}
                />
                <Route
                  path="/modules/digital-doctor-khana/telemedicine"
                  element={<DoctorKhanaTelemedicinePage />}
                />
                <Route
                  path="/modules/digital-doctor-khana/health-info"
                  element={<DoctorKhanaHealthInfoPage />}
                />
                <Route
                  path="/modules/digital-doctor-khana/emergency"
                  element={<DoctorKhanaEmergencyPage />}
                />
                <Route
                  path="/modules/digital-doctor-khana/patient"
                  element={<DoctorKhanaPatientPage />}
                />
                <Route
                  path="/modules/digital-doctor-khana/admin"
                  element={<DoctorKhanaAdminPage />}
                />

                {/* GRAMVERSE Short URL Aliases */}
                <Route path="/gramverse" element={<GramverseHomePage />} />
                <Route path="/gramverse/directory" element={<GramverseDirectoryPage />} />
                <Route path="/gramverse/services" element={<GramverseServicesPage />} />
                <Route path="/gramverse/community" element={<GramverseCommunityPage />} />
                <Route path="/gramverse/agriculture" element={<GramverseAgriculturePage />} />

                {/* Probashi Connect Short URL Aliases */}
                <Route path="/probashi-connect" element={<ProbashiHomePage />} />
                <Route path="/probashi-connect/countries" element={<ProbashiCountriesPage />} />
                <Route
                  path="/probashi-connect/country/:code"
                  element={<ProbashiCountryDetailPage />}
                />
                <Route path="/probashi-connect/services" element={<ProbashiServicesPage />} />
                <Route
                  path="/probashi-connect/family-support"
                  element={<ProbashiFamilySupportPage />}
                />
                <Route path="/probashi-connect/help" element={<ProbashiHelpPage />} />

                {/* PORASHONA 360 Short URL Aliases */}
                <Route path="/porashona-360" element={<PorashonaHomePage />} />
                <Route path="/porashona-360/subjects" element={<PorashonaSubjectsPage />} />
                <Route path="/porashona-360/ai-tutor" element={<PorashonaAiTutorPage />} />
                <Route path="/porashona-360/assessments" element={<PorashonaAssessmentsPage />} />
                <Route path="/porashona-360/student" element={<PorashonaStudentPage />} />
                <Route path="/porashona-360/teacher" element={<PorashonaTeacherPage />} />
                <Route path="/porashona-360/parent" element={<PorashonaParentPage />} />
                <Route path="/porashona-360/admin" element={<PorashonaAdminPage />} />

                {/* Digital Doctor Khana Short URL Aliases */}
                <Route path="/digital-doctor-khana" element={<DoctorKhanaHomePage />} />
                <Route path="/digital-doctor-khana/doctors" element={<DoctorKhanaDoctorsPage />} />
                <Route
                  path="/digital-doctor-khana/facilities"
                  element={<DoctorKhanaFacilitiesPage />}
                />
                <Route
                  path="/digital-doctor-khana/appointments"
                  element={<DoctorKhanaAppointmentsPage />}
                />
                <Route
                  path="/digital-doctor-khana/telemedicine"
                  element={<DoctorKhanaTelemedicinePage />}
                />
                <Route
                  path="/digital-doctor-khana/health-info"
                  element={<DoctorKhanaHealthInfoPage />}
                />
                <Route
                  path="/digital-doctor-khana/emergency"
                  element={<DoctorKhanaEmergencyPage />}
                />
                <Route path="/digital-doctor-khana/patient" element={<DoctorKhanaPatientPage />} />
                <Route path="/digital-doctor-khana/admin" element={<DoctorKhanaAdminPage />} />

                {/* Fallback Module Route */}
                <Route path="/modules/:slug" element={<ModuleDetailPage />} />

                {/* Authentication Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} /> <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Protected User Dashboard Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/profile"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/expatriate"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/saved"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/notifications"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/health"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/moderation"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer onReplaySplash={handleReplaySplash} />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
