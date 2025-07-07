
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import QRCodeCard from '@/components/dashboard/QRCodeCard';
import QuickStatsCard from '@/components/dashboard/QuickStatsCard';
import QuickActionsCard from '@/components/dashboard/QuickActionsCard';
import RecentTasksCard from '@/components/dashboard/RecentTasksCard';
import BusinessProfileCard from '@/components/dashboard/BusinessProfileCard';
import { PendingSubmissionsCard } from '@/components/dashboard/PendingSubmissionsCard';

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

  const handleBusinessUpdate = (updatedBusiness: any) => {
    setBusiness(updatedBusiness);
  };

  if (loading) {
    return <LoadingSpinner />;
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

  const activeTasks = tasks.filter(t => t.status === 'live').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-6xl mx-auto pt-8">
        <DashboardHeader 
          businessName={business.business_name}
          location={business.location}
          businessId={business.id}
        />

        {/* Business Profile Section - Moved to top */}
        <div className="mb-6">
          <BusinessProfileCard 
            business={business}
            onUpdate={handleBusinessUpdate}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          <QRCodeCard businessId={business.id} />
          <QuickStatsCard 
            activeTasks={activeTasks}
            totalTasks={tasks.length}
            isActive={business.is_active}
          />
          <QuickActionsCard businessId={business.id} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <RecentTasksCard tasks={tasks} businessId={business.id} />
          <PendingSubmissionsCard businessId={business.id} />
        </div>
      </div>
    </div>
  );
};

export default BusinessDashboard;
