
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AdminHeader } from '@/components/admin/AdminHeader';
import AdminRoute from '@/components/admin/AdminRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Building, FileText, Clock, TrendingUp, AlertTriangle, UserCog } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    pendingInfluencers: 0,
    totalInfluencers: 0,
    totalBusinesses: 0,
    pendingSubmissions: 0,
    activeBusinesses: 0,
    verifiedInfluencers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      console.log('AdminDashboard: Fetching admin dashboard stats...');
      
      // Fetch pending influencers from admin_verification_queue table
      const { data: pendingInfluencersData, error: pendingError } = await supabase
        .from('admin_verification_queue')
        .select('*')
        .eq('status', 'pending');

      console.log('AdminDashboard: Pending influencers query result:', { pendingInfluencersData, pendingError });

      if (pendingError) {
        console.error('AdminDashboard: Error fetching pending influencers:', pendingError);
      }

      // Fetch total influencers
      const { count: totalInfluencers } = await supabase
        .from('influencers')
        .select('*', { count: 'exact', head: true });

      console.log('AdminDashboard: Total influencers count:', totalInfluencers);

      // Fetch verified influencers - check for both 'approved' status and is_verified = true
      const { count: verifiedInfluencers } = await supabase
        .from('influencers')
        .select('*', { count: 'exact', head: true })
        .eq('verification_status', 'approved');

      console.log('AdminDashboard: Verified influencers count (by status):', verifiedInfluencers);

      // Also check by is_verified flag for debugging
      const { count: verifiedByFlag } = await supabase
        .from('influencers')
        .select('*', { count: 'exact', head: true })
        .eq('is_verified', true);

      console.log('AdminDashboard: Verified influencers count (by flag):', verifiedByFlag);

      // Fetch total businesses
      const { count: totalBusinesses } = await supabase
        .from('businesses')
        .select('*', { count: 'exact', head: true });

      console.log('AdminDashboard: Total businesses count:', totalBusinesses);

      // Fetch active businesses
      const { count: activeBusinesses } = await supabase
        .from('businesses')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      console.log('AdminDashboard: Active businesses count:', activeBusinesses);

      // Fetch pending submissions
      const { count: pendingSubmissions } = await supabase
        .from('task_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      console.log('AdminDashboard: Pending submissions count:', pendingSubmissions);

      const pendingCount = pendingInfluencersData?.length || 0;

      const finalStats = {
        pendingInfluencers: pendingCount,
        totalInfluencers: totalInfluencers || 0,
        verifiedInfluencers: verifiedInfluencers || 0,
        totalBusinesses: totalBusinesses || 0,
        activeBusinesses: activeBusinesses || 0,
        pendingSubmissions: pendingSubmissions || 0
      };

      console.log('AdminDashboard: Final dashboard stats calculated:', finalStats);

      setStats(finalStats);
    } catch (error: any) {
      console.error('AdminDashboard: Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <AdminHeader />
        <div className="flex items-center justify-center pt-20">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
        </div>
      </div>
    );
  }

  return (
    <AdminRoute>
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <AdminHeader />
        <div className="max-w-7xl mx-auto p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gradient mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">Overview of platform activity and pending actions</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className={stats.pendingInfluencers > 0 ? "border-orange-200 bg-orange-50" : ""}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
                {stats.pendingInfluencers > 0 ? <AlertTriangle className="h-4 w-4 text-orange-600" /> : <Clock className="h-4 w-4 text-muted-foreground" />}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingInfluencers}</div>
                <p className="text-xs text-muted-foreground">
                  Influencers awaiting approval
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Influencers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalInfluencers}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.verifiedInfluencers} verified
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Businesses</CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalBusinesses}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.activeBusinesses} active
                </p>
              </CardContent>
            </Card>

            <Card className={stats.pendingSubmissions > 0 ? "border-blue-200 bg-blue-50" : ""}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Submissions</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingSubmissions}</div>
                <p className="text-xs text-muted-foreground">
                  Task submissions to review
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>
                  Common admin tasks and shortcuts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Link to="/admin/verification">
                    <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <Clock className="w-8 h-8 text-pink-600" />
                        {stats.pendingInfluencers > 0 && (
                          <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                            {stats.pendingInfluencers} pending
                          </span>
                        )}
                      </div>
                      <h3 className="font-medium">Review Verifications</h3>
                      <p className="text-sm text-gray-600">Approve or reject influencer applications</p>
                    </div>
                  </Link>
                  
                  <Link to="/admin/submissions">
                    <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <FileText className="w-8 h-8 text-pink-600" />
                        {stats.pendingSubmissions > 0 && (
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                            {stats.pendingSubmissions} pending
                          </span>
                        )}
                      </div>
                      <h3 className="font-medium">Review Submissions</h3>
                      <p className="text-sm text-gray-600">Approve or reject task submissions</p>
                    </div>
                  </Link>
                  
                  <Link to="/admin/businesses">
                    <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <Building className="w-8 h-8 text-pink-600 mb-2" />
                      <h3 className="font-medium">Manage Businesses</h3>
                      <p className="text-sm text-gray-600">View and manage business accounts</p>
                    </div>
                  </Link>

                  <Link to="/admin/users">
                    <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <UserCog className="w-8 h-8 text-pink-600 mb-2" />
                      <h3 className="font-medium">User Management</h3>
                      <p className="text-sm text-gray-600">Delete users and manage accounts</p>
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Performance Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Platform Overview</span>
                </CardTitle>
                <CardDescription>
                  Current platform health and activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {Math.round((stats.verifiedInfluencers / Math.max(stats.totalInfluencers, 1)) * 100)}%
                    </div>
                    <div className="text-sm text-gray-600">Verification Rate</div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.round((stats.activeBusinesses / Math.max(stats.totalBusinesses, 1)) * 100)}%
                    </div>
                    <div className="text-sm text-gray-600">Active Businesses</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{stats.totalInfluencers + stats.totalBusinesses}</div>
                    <div className="text-sm text-gray-600">Total Users</div>
                  </div>
                  <div className="p-4 bg-pink-50 rounded-lg">
                    <div className="text-2xl font-bold text-pink-600">{stats.pendingInfluencers + stats.pendingSubmissions}</div>
                    <div className="text-sm text-gray-600">Pending Reviews</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminRoute>
  );
};

export default AdminDashboard;
