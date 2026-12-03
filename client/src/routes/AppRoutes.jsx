import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import Loader from '../components/common/Loader.jsx';

import Home from '../pages/public/Home.jsx';
import Jobs from '../pages/public/Jobs.jsx';
import JobDetails from '../pages/public/JobDetails.jsx';
import Login from '../pages/public/Login.jsx';
import Register from '../pages/public/Register.jsx';
import { ForgotPassword, ResetPassword } from '../pages/public/PasswordPages.jsx';

// dashboards are code-split: each role only downloads its own pages
const Notifications = lazy(() => import('../pages/shared/Notifications.jsx'));
const Account = lazy(() => import('../pages/shared/Account.jsx'));
const CDashboard = lazy(() => import('../pages/candidate/Dashboard.jsx'));
const CProfile = lazy(() => import('../pages/candidate/Profile.jsx'));
const CSaved = lazy(() => import('../pages/candidate/SavedJobs.jsx'));
const CApplications = lazy(() => import('../pages/candidate/MyApplications.jsx'));
const CInterviews = lazy(() => import('../pages/candidate/Interviews.jsx'));
const COffers = lazy(() => import('../pages/candidate/Offers.jsx'));
const RAnalytics = lazy(() => import('../pages/recruiter/Analytics.jsx'));
const RDashboard = lazy(() => import('../pages/recruiter/Dashboard.jsx'));
const RCompany = lazy(() => import('../pages/recruiter/Company.jsx'));
const RMyJobs = lazy(() => import('../pages/recruiter/MyJobs.jsx'));
const RJobForm = lazy(() => import('../pages/recruiter/JobForm.jsx'));
const RApplicants = lazy(() => import('../pages/recruiter/Applicants.jsx'));
const RInterviews = lazy(() => import('../pages/recruiter/Interviews.jsx'));
const ADashboard = lazy(() => import('../pages/admin/Dashboard.jsx'));
const AUsers = lazy(() => import('../pages/admin/Users.jsx'));
const ACompanies = lazy(() => import('../pages/admin/Companies.jsx'));
const AJobs = lazy(() => import('../pages/admin/Jobs.jsx'));
const AReports = lazy(() => import('../pages/admin/Reports.jsx'));
const ALogs = lazy(() => import('../pages/admin/Logs.jsx'));

export default function AppRoutes() {
  const user = useSelector((s) => s.auth.user);
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to={`/${user.role}`} replace /> : <Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Route>

        <Route element={<ProtectedRoute roles={['candidate']} />}>
          <Route path="/candidate" element={<DashboardLayout />}>
            <Route index element={<CDashboard />} />
            <Route path="profile" element={<CProfile />} />
            <Route path="saved" element={<CSaved />} />
            <Route path="applications" element={<CApplications />} />
            <Route path="interviews" element={<CInterviews />} />
            <Route path="offers" element={<COffers />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="account" element={<Account />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['recruiter']} />}>
          <Route path="/recruiter" element={<DashboardLayout />}>
            <Route index element={<RDashboard />} />
            <Route path="company" element={<RCompany />} />
            <Route path="jobs" element={<RMyJobs />} />
            <Route path="jobs/new" element={<RJobForm />} />
            <Route path="jobs/:id/edit" element={<RJobForm />} />
            <Route path="jobs/:id/applicants" element={<RApplicants />} />
            <Route path="analytics" element={<RAnalytics />} />
            <Route path="interviews" element={<RInterviews />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="account" element={<Account />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<ADashboard />} />
            <Route path="users" element={<AUsers />} />
            <Route path="companies" element={<ACompanies />} />
            <Route path="jobs" element={<AJobs />} />
            <Route path="reports" element={<AReports />} />
            <Route path="logs" element={<ALogs />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="account" element={<Account />} />
          </Route>
        </Route>

        <Route path="*" element={<div className="p-16 text-center text-stone-500">404 - Page not found</div>} />
      </Routes>
    </Suspense>
  );
}
