import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MobileBottomNavigation from "@/components/MobileBottomNavigation";

import { useEffect } from "react";
import { registerPushNotifications } from "@/lib/pushNotifications";

import { Capacitor } from "@capacitor/core";
import NativeLanding from "./pages/NativeLanding";
import AdminThisWeek from "./pages/AdminThisWeek";

import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AuthConfirm from "./pages/AuthConfirm";
import AuthCallback from "./pages/AuthCallback";
import Signup from "./pages/Signup";
import UnifiedSignup from "./pages/UnifiedSignup";
import { updateUserActivity } from "@/lib/updateUserActivity";
import ExploreCategory from "./pages/ExploreCategory";


import Verification from "./pages/Verification";
import QRLanding from "./pages/QRLanding";
import QRRedirect from "./pages/QRRedirect";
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
import BusinessPreview from "./pages/BusinessPreview";
import Rewards from "./pages/Rewards";
import Help from "./pages/Help";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Contact from "./pages/Contact";
import TaskDetails from "./pages/TaskDetails";
import EditTask from "./pages/EditTask";
import RedeemRewards from "./pages/RedeemRewards";
import AdminManualVerify from "./pages/AdminManualVerify";
import AdminCodePools from "./pages/AdminCodePools";
import AdminAmbassadors from "./pages/AdminAmbassadors";
import AdminExplore from "./pages/AdminExplore";
import StaffManagement from "./pages/StaffManagement";
import StaffSetup from "./pages/StaffSetup";
import StaffRedeem from "./pages/StaffRedeem";
import BusinessVoucherManagement from "./pages/BusinessVoucherManagement";
import GetStarted from "./pages/GetStarted";

import ExploreBusinesses from "./pages/ExploreBusinesses";
import { AnalyticsRouteTracker } from "./components/AnalyticsRouteTracker";
import { ReferralTracker } from "./components/ReferralTracker";
import Join from "./pages/Join";

import RequireProfile from "./components/auth/RequireProfile";
import OAuthReturnGate from "./components/auth/OAuthReturnGate";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    registerPushNotifications();
    updateUserActivity();
  }, []);

  return (

  
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AnalyticsRouteTracker />
          <ReferralTracker />
          <OAuthReturnGate />
          <Routes>
            <Route 
               path="/"
               element={
                 Capacitor.isNativePlatform()
                   ? <NativeLanding />
                   : <Index />
               }
            />
            <Route path="/join/:slug" element={<Join />} />

            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/auth/confirm" element={<AuthConfirm />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/unified-signup" element={<UnifiedSignup />} />
            
            <Route path="/verification" element={<Verification />} />
            <Route path="/profile" element={<RequireProfile><Profile /></RequireProfile>} />
            <Route path="/business-profile" element={<BusinessProfile />} />
            <Route path="/rewards" element={<RequireProfile><Rewards /></RequireProfile>} />
            <Route path="/influencer-signup" element={<InfluencerSignup />} />
            <Route path="/signup/influencer" element={<InfluencerSignup />} />
            <Route path="/pending-verification" element={<PendingVerification />} />
            <Route path="/businesses" element={<Businesses />} />
            

            <Route
              path="/explore"
                     element={
                   <RequireProfile>
                   <ExploreBusinesses />
                   </RequireProfile>
                  }
                />

            <Route
              path="/explore/category/:category"
              element={
                <RequireProfile>
                  <ExploreCategory />
                </RequireProfile>
              }
            />

            <Route path="/tasks/:taskId/submit" element={<RequireProfile><TaskSubmission /></RequireProfile>} />
            <Route path="/qr/:businessId" element={<QRLanding />} />
            <Route path="/q/:token" element={<QRRedirect />} />
            <Route path="/business/:businessId/tasks" element={<BusinessTasks />} />
            <Route path="/business-signup" element={<BusinessSignup />} />
            <Route path="/business/onboarding" element={<BusinessSignup />} />
            <Route path="/business/:businessId/success" element={<BusinessSuccess />} />
            <Route path="/business/:businessId/dashboard" element={<BusinessDashboard />} />
            <Route path="/business/:businessId/preview" element={<BusinessPreview />} />
            <Route path="/business/:businessId/create-task" element={<CreateTask />} />
            <Route path="/business/:businessId/tasks-manage" element={<ManageTasks />} />
            <Route path="/business/:businessId/tasks/:taskId" element={<TaskDetails />} />
            <Route path="/business/:businessId/tasks/:taskId/submissions" element={<AdminSubmissions />} />
            <Route path="/business/:businessId/tasks/:taskId/edit" element={<EditTask />} />
            <Route path="/business/:businessId/redeem" element={<RedeemRewards />} />
            <Route path="/business/:businessId/analytics" element={<BusinessAnalytics />} />
            <Route path="/reward/:submissionId" element={<RewardScreen />} />
            <Route path="/monitor" element={<PostMonitor />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/verification" element={<AdminVerification />} />
            <Route path="/admin/submissions" element={<AdminSubmissions />} />
            <Route path="/admin/businesses" element={<AdminBusinesses />} />
            <Route path="/admin/explore" element={<AdminExplore />} />

            <Route path="/admin/this-week" element={<AdminThisWeek />} />

            <Route path="/admin/manual-verify" element={<AdminManualVerify />} />
            <Route path="/admin/code-pools" element={<AdminCodePools />} />
            <Route path="/admin/ambassadors" element={<AdminAmbassadors />} />
            <Route path="/business/:businessId/staff" element={<StaffManagement />} />
            <Route path="/business/:businessId/vouchers" element={<BusinessVoucherManagement />} />
            <Route path="/staff/setup" element={<StaffSetup />} />
            <Route path="/staff/redeem" element={<StaffRedeem />} />
            <Route path="/help" element={<Help />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/get-started" element={<GetStarted />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <MobileBottomNavigation />
        </BrowserRouter>

      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);
};

export default App;
