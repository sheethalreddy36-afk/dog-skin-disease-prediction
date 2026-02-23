import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Stethoscope, History as HistoryIcon, MapPin, Zap } from 'lucide-react';
import Home from './pages/Home';
import Clinics from './pages/Clinics';
import History from './pages/History';
import Auth from './components/Auth';
import './App.css';

function NavLink({ to, icon: Icon, label }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`btn btn-secondary`}
      style={isActive ? {
        background: 'rgba(255, 107, 53, 0.15)',
        borderColor: 'rgba(255, 107, 53, 0.35)',
        color: 'var(--accent-primary)'
      } : {}}
    >
      <Icon size={16} /> {label}
    </Link>
  );
}

function AppContent() {
  return (
    <div className="app-container">
      <nav className="navbar">
        <Link to="/" className="nav-brand">
          <Stethoscope className="nav-brand-icon" size={28} />
          <span className="text-gradient">DermoDog</span>
          <span style={{ fontSize: '0.65rem', color: 'var(--accent-primary)', background: 'rgba(255,107,53,0.1)', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-full)', fontWeight: '600', border: '1px solid rgba(255,107,53,0.2)' }}>AI</span>
        </Link>

        <div className="nav-links">
          <NavLink to="/" icon={Zap} label="Scan" />
          <NavLink to="/history" icon={HistoryIcon} label="History" />
          <NavLink to="/clinics" icon={MapPin} label="Clinics" />
        </div>

        <Auth />
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/history" element={<History />} />
          <Route path="/clinics" element={<Clinics />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
