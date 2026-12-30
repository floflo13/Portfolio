import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import Home, {Labs} from '@/pages/Home';

const ProjectPage = lazy(() => import('@/pages/ProjectPage'));
const BiLab = lazy(() => import('@/pages/BiLab'));
const AiLab = lazy(() => import('@/pages/AiLab'));
const CvPage = lazy(() => import('@/pages/CvPage'));
const NotFound = lazy(() => import('@/pages/NotFound'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projets/:slug" element={<ProjectPage />} />
            <Route path="lab" element={<div className="folio standalone-labs"><Labs/></div>} />
            <Route path="lab/bi"  element={<BiLab />} />
            <Route path="lab/ia" element={<AiLab />} />
            <Route path="cv" element={<CvPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
      </Routes>
    </BrowserRouter>
  );
}
