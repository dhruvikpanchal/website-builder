import { Routes, Route } from 'react-router-dom';

// pages files
import Community from '../pages/Community.tsx';
import Home from '../pages/Home.tsx';
import MyProjects from '../pages/MyProjects.tsx';
import Preview from '../pages/Preview.tsx';
import Pricing from '../pages/Pricing.tsx';
import Projects from '../pages/Projects.tsx';
import View from '../pages/View.tsx';
import AuthPage from '../pages/auth/AuthPage.tsx';
import Settings from '../pages/Settings.tsx';

// layout file
import MainLayout from '../layout/MainLayout.tsx';

import WithoutNavbarLayout from '../layout/WithoutNavbarLayout.tsx';

function AppRoute() {
  return (
    <Routes>
      {/* with navbar */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/community" element={<Community />} />
        <Route path="/auth/:pathname" element={<AuthPage />} />
        <Route path="/account/settings" element={<Settings />} />
      </Route>

      {/* Without navbar */}
      <Route element={<WithoutNavbarLayout />}>
        <Route path="/view/:projectId" element={<View />} />
        <Route path="/preview/:projectId" element={<Preview />} />
        <Route path="/projects/:projectId" element={<Projects />} />
        <Route path="/preview/:projectId/:versionId" element={<Preview />} />
      </Route>
    </Routes>
  );
}

export { AppRoute };
