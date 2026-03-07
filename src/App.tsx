import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import ProjectsPage from "./pages/ProjectsPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import NotFound from "./pages/NotFound";
import { ThemeProvider } from "./components/ThemeProvider";
import InteractiveGrid from "./components/InteractiveGrid";

const queryClient = new QueryClient();

import { ErrorBoundary } from 'react-error-boundary';

const ErrorFallback = ({ error }: any) => (
  <div role="alert" style={{ color: 'red', padding: '20px', background: 'black', minHeight: '100vh' }}>
    <h2 style={{ fontSize: '24px', marginBottom: '10px' }}>Something went wrong:</h2>
    <pre style={{ color: 'white', whiteSpace: 'pre-wrap' }}>{error.message}</pre>
    <pre style={{ color: 'gray', marginTop: '10px', fontSize: '12px' }}>{error.stack}</pre>
  </div>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <div className="fixed inset-0 z-0 bg-background pointer-events-none transition-colors duration-500" /> {/* Added div */}
        <div className="relative z-0 pointer-events-none">
          <InteractiveGrid />
        </div>
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ErrorBoundary>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
