
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, Plus, BarChart3, Settings, Eye } from 'lucide-react';

const BusinessDashboard = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch business
        const { data: businessData, error: businessError } = await supabase
          .from('businesses')
          .select('*')
          .eq('id', businessId)
          .eq('user_id', user.id)
          .single();

        if (businessError) throw businessError;
        setBusiness(businessData);

        // Fetch tasks
        const { data: tasksData, error: tasksError } = await supabase
          .from('tasks')
          .select('*')
          .eq('business_id', businessId)
          .order('created_at', { ascending: false });

        if (tasksError) throw tasksError;
        setTasks(tasksData || []);
      } catch (error: any) {
        console.error('Error fetching data:', error);
        navigate('/businesses');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [businessId, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold mb-4">Business Not Found</h2>
            <p className="text-gray-600 mb-6">You don't have access to this business or it doesn't exist.</p>
            <Button onClick={() => navigate('/businesses')}>Go to Businesses</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const qrCodeUrl = `${window.location.origin}/qr/${business.id}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-6xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gradient">{business.business_name}</h1>
            <p className="text-gray-600">{business.location}</p>
          </div>
          <div className="flex space-x-2">
            <Button asChild variant="outline">
              <Link to={`/qr/${business.id}`}>
                <Eye className="w-4 h-4 mr-2" />
                Preview Page
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`/business/${business.id}/analytics`}>
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* QR Code */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <QrCode className="w-5 h-5" />
                <span>QR Code</span>
              </CardTitle>
              <CardDescription>
                Share this QR code to help influencers find your business
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                <QrCode className="w-24 h-24 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 mb-4">Links to: {qrCodeUrl}</p>
              <Button className="w-full" onClick={() => window.open(qrCodeUrl, '_blank')}>
                View Public Page
              </Button>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Active Tasks</span>
                <Badge variant="secondary">{tasks.filter(t => t.status === 'live').length}</Badge>
              </div>
              <div className="flex justify-between">
                <span>Total Tasks</span>
                <Badge variant="outline">{tasks.length}</Badge>
              </div>
              <div className="flex justify-between">
                <span>Status</span>
                <Badge className={business.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {business.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full bg-gradient-primary hover:opacity-90">
                <Link to={`/business/${business.id}/create-task`}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Task
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to={`/business/${business.id}/tasks`}>
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Tasks
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Tasks */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
            <CardDescription>Your latest task activities</CardDescription>
          </CardHeader>
          <CardContent>
            {tasks.length > 0 ? (
              <div className="space-y-4">
                {tasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-semibold">{task.title}</h4>
                      <p className="text-sm text-gray-600">{task.platform} • ${task.reward} reward</p>
                    </div>
                    <Badge variant={task.status === 'live' ? 'default' : 'secondary'}>
                      {task.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-gray-700 mb-4">No Tasks Yet</h3>
                <p className="text-gray-600 mb-6">Create your first task to start working with influencers!</p>
                <Button asChild className="bg-gradient-primary hover:opacity-90">
                  <Link to={`/business/${business.id}/create-task`}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Task
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BusinessDashboard;
