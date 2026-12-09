import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import Index from "./pages/Index";
import ProjectsPage from "./pages/ProjectsPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import ResearchPage from "./pages/ResearchPage";
import PaperDetailPage from "./pages/PaperDetailPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ErrorFallback = ({ error }: FallbackProps) => (
  <div role="alert" className="min-h-screen bg-paper px-6 py-16 font-mono text-ink">
    <h2 className="mb-3 text-xl font-semibold">Something went wrong.</h2>
    <pre className="whitespace-pre-wrap text-sm text-ink-muted">{error instanceof Error ? error.message : String(error)}</pre>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/research/:slug" element={<PaperDetailPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
