
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Users, Building, FileText } from 'lucide-react';
import { useAdminStats } from '@/hooks/useAdminStats';
import { useRecentActivity } from '@/hooks/useRecentActivity';
import { MonthlyStatsChart } from '@/components/admin/MonthlyStatsChart';
import { BusinessRequestsCard } from '@/components/admin/BusinessRequestsCard';

const AdminDashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(false);
  const { totalUsers, totalBusinesses, totalInfluencers, pendingSubmissions, loading: statsLoading } = useAdminStats();
  const { activities, loading: activitiesLoading } = useRecentActivity();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      navigate('/auth');
      return;
    }

    // Check if user is admin
    if (user.email !== 'viralist.llc@gmail.com') {
      navigate('/');
      return;
    }

    setAuthorized(true);
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
      <div className="mb-5 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">
          Manage your Viralist platform
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-5 sm:mb-8">
       <Card className="min-w-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">
              Total Users
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent className="p-4 pt-1 sm:p-6 sm:pt-0">
            <div className="text-xl sm:text-2xl font-bold">
              {statsLoading ? '...' : totalUsers}
            </div>
            <p className="text-[11px] sm:text-xs text-muted-foreground">
              Registered users
            </p>
          </CardContent>
        </Card>

          <Card className="min-w-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1 sm:p-6 sm:pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">
                  Businesses
                </CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>

              <CardContent className="p-4 pt-1 sm:p-6 sm:pt-0">
                <div className="text-xl sm:text-2xl font-bold">
                  {statsLoading ? '...' : totalBusinesses}
                </div>
                <p className="text-[11px] sm:text-xs text-muted-foreground">
                  Active businesses
                </p>
              </CardContent>
           </Card>

           <Card className="min-w-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">
              Influencers
            </CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent className="p-4 pt-1 sm:p-6 sm:pt-0">
            <div className="text-xl sm:text-2xl font-bold">
              {statsLoading ? '...' : totalInfluencers}
            </div>
            <p className="text-[11px] sm:text-xs text-muted-foreground">
              Verified influencers
            </p>
          </CardContent>
        </Card>


                    <Card className="min-w-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1 sm:p-6 sm:pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">
                  Submissions
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>

              <CardContent className="p-4 pt-1 sm:p-6 sm:pt-0">
                <div className="text-xl sm:text-2xl font-bold">
                  {statsLoading ? '...' : pendingSubmissions}
                </div>
                <p className="text-[11px] sm:text-xs text-muted-foreground">
                  Pending review
                </p>
              </CardContent>
            </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">

  {/* Recent Activity */}
  <Card>
    <CardHeader className="p-4 sm:p-6">
      <CardTitle className="text-lg sm:text-2xl">
        Recent Activity
      </CardTitle>

      <CardDescription className="text-xs sm:text-sm">
        Latest platform activity
      </CardDescription>
    </CardHeader>

    <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
      {activitiesLoading ? (
        <p className="text-sm text-gray-600">Loading...</p>
      ) : activities.length === 0 ? (
        <p className="text-sm text-gray-600">No recent activity</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {activities.slice(0, 6).map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 py-3 first:pt-0"
            >
              <div className="flex-shrink-0 mt-0.5">
                {activity.type === 'task_created' ? (
                  <Building className="h-4 w-4 text-blue-500" />
                ) : (
                  <FileText className="h-4 w-4 text-green-500" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-gray-900 leading-snug break-words">
                  <span className="font-semibold">
                    {activity.actor}
                  </span>{' '}
                  {activity.action}
                </p>

                <p className="text-[11px] text-gray-500 mt-1">
                  {new Date(activity.timestamp).toLocaleString()}
                </p>

                {activity.details && (
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {activity.details}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </CardContent>
  </Card>

  {/* Monthly Growth */}
  <MonthlyStatsChart />

</div>

{/* Business Requests */}
<div className="mt-4 sm:mt-6">
  <BusinessRequestsCard />
</div>

      </div>
    </div>
  );
};

export default AdminDashboard;
