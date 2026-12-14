import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import { HowWeWork, About, Contact } from './pages/Static.jsx';

// Heavier tool pages load on demand
const Machines = lazy(() => import('./pages/Machines.jsx'));
const RequirementBuilder = lazy(() => import('./pages/RequirementBuilder.jsx'));
const Calculators = lazy(() => import('./pages/Calculators.jsx'));
const MachineCheck = lazy(() => import('./pages/MachineCheck.jsx'));
const Compare = lazy(() => import('./pages/Compare.jsx'));
const Configurator = lazy(() => import('./pages/Configurator.jsx'));
const SharedConfig = lazy(() => import('./pages/Configurator.jsx').then((m) => ({ default: m.SharedConfig })));
const SiteReadiness = lazy(() => import('./pages/SiteReadiness.jsx'));
const BuildTracker = lazy(() => import('./pages/BuildTracker.jsx'));
const ClientArea = lazy(() => import('./pages/ClientArea.jsx'));

export default function App() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: 64 }} role="status">Loading…</div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="machines/:cat?" element={<Machines />} />
          <Route path="how-we-work" element={<HowWeWork />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="requirement-builder" element={<RequirementBuilder />} />
          <Route path="sizing-calculators" element={<Calculators />} />
          <Route path="machine-check" element={<MachineCheck />} />
          <Route path="compare" element={<Compare />} />
          <Route path="configurator" element={<Configurator />} />
          <Route path="c/:code" element={<SharedConfig />} />
          <Route path="site-readiness" element={<SiteReadiness />} />
          <Route path="build-tracker" element={<BuildTracker />} />
          <Route path="client-area/:section?" element={<ClientArea />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
