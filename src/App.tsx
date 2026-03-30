import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import FamilyHistory from "./pages/FamilyHistory";
import Storytelling from "./pages/Storytelling";
import { FamilyTreeSearch } from "./components/family-tree/FamilyTreeSearch";
import RegisterPage from "./pages/RegisterPage";
// import AllTreesPage from "./pages/AllTreesPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/registre" element={<RegisterPage />} />
          <Route path="/history" element={<FamilyHistory />} />
          <Route path="/storytelling" element={<Storytelling />} />
          <Route path="/trees" element={<FamilyTreeSearch />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
