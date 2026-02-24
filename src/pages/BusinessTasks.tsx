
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
    <div className="min-h-screen bg-background">
      {/* Gradient header */}
      <div className="bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 px-4 pt-10 pb-8 rounded-b-3xl shadow-lg shadow-purple-500/15">
        <div className="max-w-[640px] mx-auto">
          {business && (
            <>
              <button
                onClick={() => navigate('/businesses')}
                className="flex items-center gap-1 text-sm font-medium text-white/80 hover:text-white mb-4 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Back
              </button>
              <div className="flex items-center gap-4 mt-1">
                {business.logo_url && (
                  <img 
                    src={business.logo_url} 
                    alt={business.business_name} 
                    className="w-14 h-14 object-contain rounded-xl bg-white p-1 shadow-md"
                  />
                )}
                <div>
                  <h1 className="text-xl sm:text-2xl font-bricolage font-bold text-white">{business.business_name}</h1>
                  <p className="text-sm text-white/70 font-bricolage">{business.location}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="max-w-[640px] mx-auto px-4 pt-6 pb-12">
        <TasksList tasks={tasks} />
      </div>
    </div>
  );
};

export default BusinessTasks;
