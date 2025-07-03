import { QueryClient } from "@tanstack/react-query";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Home from "@/pages/Home";
import Auth from "@/pages/Auth";
import Businesses from "@/pages/Businesses";
import BusinessSignup from "@/pages/BusinessSignup";
import Verification from "@/pages/Verification";
import PendingVerification from "@/pages/PendingVerification";
import { Toaster } from "@/components/ui/toaster";
import TaskDetails from "@/pages/TaskDetails";
import BusinessDashboard from "@/pages/BusinessDashboard";
import CreateTask from "@/pages/CreateTask";
import EditTask from "@/pages/EditTask";
import AdminVerification from "@/pages/AdminVerification";

function App() {
  return (
    <QueryClient>
      <div className="min-h-screen bg-background">
        <Router>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/businesses" element={<Businesses />} />
              <Route path="/business-signup" element={<BusinessSignup />} />
              <Route path="/verification" element={<Verification />} />
              <Route path="/pending-verification" element={<PendingVerification />} />
              <Route path="/tasks/:taskId" element={<TaskDetails />} />
              <Route path="/businesses/:businessId" element={<BusinessDashboard />} />
              <Route path="/businesses/:businessId/create-task" element={<CreateTask />} />
              <Route path="/businesses/:businessId/edit-task/:taskId" element={<EditTask />} />
              <Route path="/admin/verification" element={<AdminVerification />} />
            </Routes>
            <Toaster />
          </AuthProvider>
        </Router>
      </div>
    </QueryClient>
  );
}

export default App;
