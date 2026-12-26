import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import TopBar from './components/TopBar.jsx';

const BeginnerHome = lazy(() => import('./pages/BeginnerHome.jsx'));
const ExpertHome = lazy(() => import('./pages/ExpertHome.jsx'));

// One address, two dashboards. The saved mode decides which one opens.
function Dashboard() {
  const { user } = useAuth();
  const expert = user.mode === 'expert';
  const Home = expert ? ExpertHome : BeginnerHome;
  const colours = expert ? 'bg-[#0f1e2c] text-slate-100' : 'bg-mist text-navy';
  return (
    <div className={`min-h-screen ${colours}`}>
      <TopBar />
      <Suspense fallback={<p className="p-6">Loading...</p>}><Home /></Suspense>
      <p className="px-6 pb-6 text-center text-sm opacity-80">
        Educational simulation with old prices. Not investment advice.
      </p>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6">Loading...</p>;
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
