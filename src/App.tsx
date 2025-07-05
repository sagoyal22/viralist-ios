
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";
import AdminRoute from "@/components/admin/AdminRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Verification from "./pages/Verification";
import QRLanding from "./pages/QRLanding";
import Businesses from "./pages/Businesses";
import BusinessTasks from "./pages/BusinessTasks";
import RewardScreen from "./pages/RewardScreen";
import PostMonitor from "./pages/PostMonitor";
import AdminVerification from "./pages/AdminVerification";
import AdminDashboard from "./pages/AdminDashboard";
import BusinessSignup from "./pages/BusinessSignup";
import BusinessSuccess from "./pages/BusinessSuccess";
import BusinessDashboard from "./pages/BusinessDashboard";
import CreateTask from "./pages/CreateTask";
import ManageTasks from "./pages/ManageTasks";
import BusinessAnalytics from "./pages/BusinessAnalytics";
import InfluencerSignup from "./pages/InfluencerSignup";
import PendingVerification from "./pages/PendingVerification";
import InfluencerBusinesses from "./pages/InfluencerBusinesses";
import TaskSubmission from "./pages/TaskSubmission";
import NotFound from "./pages/NotFound";
import AdminSubmissions from "./pages/AdminSubmissions";
import AdminBusinesses from "./pages/AdminBusinesses";
import Profile from "./pages/Profile";
import BusinessProfile from "./pages/BusinessProfile";
import AdminLogin from "./pages/AdminLogin";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <AdminAuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/verification" element={<Verification />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/business-profile" element={<BusinessProfile />} />
              <Route path="/signup/influencer" element={<InfluencerSignup />} />
              <Route path="/pending-verification" element={<PendingVerification />} />
              <Route path="/businesses" element={<InfluencerBusinesses />} />
              <Route path="/tasks/:taskId/submit" element={<TaskSubmission />} />
              <Route path="/qr/:businessId" element={<QRLanding />} />
              <Route path="/business/:businessId/tasks" element={<BusinessTasks />} />
              <Route path="/business-signup" element={<BusinessSignup />} />
              <Route path="/business/:businessId/success" element={<BusinessSuccess />} />
              <Route path="/business/:businessId/dashboard" element={<BusinessDashboard />} />
              <Route path="/business/:businessId/create-task" element={<CreateTask />} />
              <Route path="/business/:businessId/tasks-manage" element={<ManageTasks />} />
              <Route path="/business/:businessId/analytics" element={<BusinessAnalytics />} />
              <Route path="/reward/:submissionId" element={<RewardScreen />} />
              <Route path="/monitor" element={<PostMonitor />} />
              
              {/* Hidden Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />
              <Route path="/admin" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />
              <Route path="/admin/verification" element={
                <AdminRoute>
                  <AdminVerification />
                </AdminRoute>
              } />
              <Route path="/admin/submissions" element={
                <AdminRoute>
                  <AdminSubmissions />
                </AdminRoute>
              } />
              <Route path="/admin/businesses" element={
                <AdminRoute>
                  <AdminBusinesses />
                </AdminRoute>
              } />
              
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AdminAuthProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
