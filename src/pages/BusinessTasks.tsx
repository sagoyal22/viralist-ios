
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import BusinessHeader from '@/components/BusinessHeader';
import TasksList from '@/components/tasks/TasksList';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';

const BusinessTasks = () => {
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
      const { data: businessData } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId)
        .single();

      const { data: tasksData } = await supabase
        .from('tasks')
        .select('*')
        .eq('business_id', businessId)
        .eq('status', 'live');

      setBusiness(businessData);
      setTasks(tasksData || []);
      setLoading(false);
    };

    fetchData();
  }, [businessId, user, navigate]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {business && (
          <BusinessHeader 
            business={business} 
            onBack={() => navigate('/businesses')} 
          />
        )}

        <TasksList tasks={tasks} />
      </div>
    </div>
  );
};

export default BusinessTasks;
