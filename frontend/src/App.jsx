import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import { HowWeWork, About, Contact } from './pages/Static.jsx';
import { Login, Register, Forgot } from './pages/Auth.jsx';
import { NotFound, Legal } from './pages/Misc.jsx';
import RequireAuth from './components/RequireAuth.jsx';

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
const MachineDetail = lazy(() => import('./pages/MachineDetail.jsx'));
const SolutionPage = lazy(() => import('./pages/SolutionPage.jsx'));

export default function App() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: 64 }} role="status">Loading…</div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="machines/:cat?" element={<Machines />} />
          <Route path="machines/:cat/:id" element={<MachineDetail />} />
          <Route path="solutions/:slug" element={<SolutionPage />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<Forgot />} />
          <Route path="terms" element={<Legal kind="terms" />} />
          <Route path="privacy" element={<Legal kind="privacy" />} />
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
          <Route path="build-tracker" element={<RequireAuth><BuildTracker /></RequireAuth>} />
          <Route path="client-area/:section?" element={<RequireAuth><ClientArea /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
