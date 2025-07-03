
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "@/pages/Index";
import Auth from "@/pages/Auth";
import Businesses from "@/pages/Businesses";
import BusinessSignup from "@/pages/BusinessSignup";
import Verification from "@/pages/Verification";
import PendingVerification from "@/pages/PendingVerification";
import { Toaster } from "@/components/ui/toaster";
import BusinessDashboard from "@/pages/BusinessDashboard";
import CreateTask from "@/pages/CreateTask";
import AdminVerification from "@/pages/AdminVerification";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background">
        <Router>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/businesses" element={<Businesses />} />
              <Route path="/business-signup" element={<BusinessSignup />} />
              <Route path="/verification" element={<Verification />} />
              <Route path="/pending-verification" element={<PendingVerification />} />
              <Route path="/businesses/:businessId" element={<BusinessDashboard />} />
              <Route path="/businesses/:businessId/create-task" element={<CreateTask />} />
              <Route path="/admin/verification" element={<AdminVerification />} />
            </Routes>
            <Toaster />
          </AuthProvider>
        </Router>
      </div>
    </QueryClientProvider>
  );
}

export default App;
