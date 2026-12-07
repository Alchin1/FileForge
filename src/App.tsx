import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ThemeProvider } from './hooks/ThemeProvider';
import Home from './pages/Home';

const ConvertImage = lazy(() => import('./pages/ConvertImage'));
const CompressImage = lazy(() => import('./pages/CompressImage'));
const ResizeImage = lazy(() => import('./pages/ResizeImage'));
const CropImage = lazy(() => import('./pages/CropImage'));
const MergePdf = lazy(() => import('./pages/MergePdf'));
const SplitPdf = lazy(() => import('./pages/SplitPdf'));
const ReorderPdf = lazy(() => import('./pages/ReorderPdf'));
const ImageToPdf = lazy(() => import('./pages/ImageToPdf'));
const About = lazy(() => import('./pages/About'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Faq = lazy(() => import('./pages/Faq'));
const NotFound = lazy(() => import('./pages/NotFound'));

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tools/convert-image" element={<ConvertImage />} />
        <Route path="tools/compress-image" element={<CompressImage />} />
        <Route path="tools/resize-image" element={<ResizeImage />} />
        <Route path="tools/crop-image" element={<CropImage />} />
        <Route path="tools/merge-pdf" element={<MergePdf />} />
        <Route path="tools/split-pdf" element={<SplitPdf />} />
        <Route path="tools/reorder-pdf" element={<ReorderPdf />} />
        <Route path="tools/image-to-pdf" element={<ImageToPdf />} />
        <Route path="about" element={<About />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="faq" element={<Faq />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}
