import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import SpeedTiers from './pages/SpeedTiers';

function Nav() {
  return (
    <nav
      className="flex shrink-0 px-2"
      style={{ background: 'white', borderBottom: '1px solid #e2e8f0' }}
    >
      <NavLink
        to="/speed"
        className={({ isActive }) =>
          `text-sm px-4 py-3 border-b-2 transition-colors ${
            isActive
              ? 'border-blue-600 text-blue-600 font-medium'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`
        }
      >
        ⚡ Speed Tiers
      </NavLink>
      <span
        className="text-sm px-4 py-3 border-b-2 border-transparent cursor-not-allowed select-none"
        style={{ color: '#d1d5db' }}
        title="Coming soon"
      >
        💥 Damage Calc
      </span>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen" style={{ background: '#f1f5f9', color: '#0f172a' }}>
        <Nav />
        <Routes>
          <Route path="/speed" element={<SpeedTiers />} />
          <Route path="*" element={<Navigate to="/speed" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
