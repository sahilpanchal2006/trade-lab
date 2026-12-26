import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import AppShell from './components/AppShell.jsx';
import { Loading } from './components/UI.jsx';
const BeginnerHome = lazy(() => import('./pages/BeginnerHome.jsx'));
const ExpertHome = lazy(() => import('./pages/ExpertHome.jsx'));
const Goals = lazy(() => import('./pages/Goals.jsx'));
const Portfolio = lazy(() => import('./pages/Portfolio.jsx'));
const Funds = lazy(() => import('./pages/Funds.jsx'));
const RiskProfile = lazy(() => import('./pages/RiskProfile.jsx'));
const Calculator = lazy(() => import('./pages/Calculator.jsx'));
const Diary = lazy(() => import('./pages/Diary.jsx'));
const Alerts = lazy(() => import('./pages/Alerts.jsx'));
const Lessons = lazy(() => import('./pages/Lessons.jsx'));
const Assistant = lazy(() => import('./pages/Assistant.jsx'));
const News = lazy(() => import('./pages/News.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return <Suspense fallback={<Loading />}><Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
    <Route element={user ? <AppShell /> : <Navigate to="/login" replace />}>
      <Route index element={user?.mode === 'expert' ? <ExpertHome /> : <BeginnerHome />} />
      <Route path="goals" element={<Goals />} /><Route path="portfolio" element={<Portfolio />} />
      <Route path="funds" element={<Funds />} /><Route path="risk" element={<RiskProfile />} />
      <Route path="calculator" element={<Calculator />} /><Route path="diary" element={<Diary />} />
      <Route path="alerts" element={<Alerts />} /><Route path="learn" element={<Lessons />} />
      <Route path="assistant" element={<Assistant />} />
      <Route path="news" element={user?.mode === 'expert' ? <News /> : <Navigate to="/" replace />} />
      <Route path="admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" replace />} />
    </Route><Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense>;
}
