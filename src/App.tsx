
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Signup from "./pages/Signup";
import BusinessSignup from "./pages/BusinessSignup";
import InfluencerSignup from "./pages/InfluencerSignup";
import BusinessDashboard from "./pages/BusinessDashboard";
import CreateTask from "./pages/CreateTask";
import EditTask from "./pages/EditTask";
import ManageTasks from "./pages/ManageTasks";
import ManageBusinessTasks from "./pages/ManageBusinessTasks";
import Businesses from "./pages/Businesses";
import InfluencerBusinesses from "./pages/InfluencerBusinesses";
import TaskSubmission from "./pages/TaskSubmission";
import Profile from "./pages/Profile";
import Onboarding from "./pages/Onboarding";
import PendingVerification from "./pages/PendingVerification";
import Verification from "./pages/Verification";
import BusinessSuccess from "./pages/BusinessSuccess";
import BusinessProfile from "./pages/BusinessProfile";
import BusinessTasks from "./pages/BusinessTasks";
import BusinessAnalytics from "./pages/BusinessAnalytics";
import PostMonitor from "./pages/PostMonitor";
import RewardScreen from "./pages/RewardScreen";
import QRLanding from "./pages/QRLanding";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminVerification from "./pages/AdminVerification";
import AdminSubmissions from "./pages/AdminSubmissions";
import AdminBusinesses from "./pages/AdminBusinesses";
import AdminUserManagement from "./pages/AdminUserManagement";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <AdminAuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/business-signup" element={<BusinessSignup />} />
              <Route path="/influencer-signup" element={<InfluencerSignup />} />
              
              {/* Business Dashboard Routes */}
              <Route path="/business-dashboard" element={<BusinessDashboard />} />
              <Route path="/business/:businessId/dashboard" element={<BusinessDashboard />} />
              
              {/* Task Management Routes */}
              <Route path="/create-task" element={<CreateTask />} />
              <Route path="/business/:businessId/create-task" element={<CreateTask />} />
              <Route path="/manage-tasks" element={<ManageTasks />} />
              <Route path="/business/:businessId/manage-tasks" element={<ManageBusinessTasks />} />
              <Route path="/business/:businessId/tasks/:taskId/edit" element={<EditTask />} />
              <Route path="/manage-business-tasks" element={<ManageBusinessTasks />} />
              
              {/* Business Pages */}
              <Route path="/businesses" element={<Businesses />} />
              <Route path="/influencer-businesses" element={<InfluencerBusinesses />} />
              <Route path="/business-success" element={<BusinessSuccess />} />
              <Route path="/business/:businessId/success" element={<BusinessSuccess />} />
              <Route path="/business-profile" element={<BusinessProfile />} />
              <Route path="/business/:businessId/profile" element={<BusinessProfile />} />
              <Route path="/business-tasks" element={<BusinessTasks />} />
              <Route path="/business/:businessId/tasks" element={<BusinessTasks />} />
              <Route path="/business-analytics" element={<BusinessAnalytics />} />
              <Route path="/business/:businessId/analytics" element={<BusinessAnalytics />} />
              
              {/* Task and Submission Routes */}
              <Route path="/task-submission/:taskId" element={<TaskSubmission />} />
              
              {/* User Routes */}
              <Route path="/profile" element={<Profile />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/pending-verification" element={<PendingVerification />} />
              <Route path="/verification" element={<Verification />} />
              
              {/* Monitoring and Rewards */}
              <Route path="/monitor" element={<PostMonitor />} />
              <Route path="/post-monitor/:submissionId" element={<PostMonitor />} />
              <Route path="/reward/:submissionId" element={<RewardScreen />} />
              
              {/* QR Landing */}
              <Route path="/qr/:businessId" element={<QRLanding />} />
              
              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/verification" element={<AdminVerification />} />
              <Route path="/admin/submissions" element={<AdminSubmissions />} />
              <Route path="/admin/businesses" element={<AdminBusinesses />} />
              <Route path="/admin/users" element={<AdminUserManagement />} />
              
              {/* 404 Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AdminAuthProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
