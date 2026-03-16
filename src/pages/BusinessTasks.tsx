
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import TasksList from '@/components/tasks/TasksList';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { MapPin, ChevronLeft } from 'lucide-react';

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
      const now = new Date().toISOString();

      const [{ data: businessData }, { data: tasksData }] = await Promise.all([
        supabase.from('businesses').select('*').eq('id', businessId).single(),
        supabase
          .from('tasks')
          .select('*')
          .eq('business_id', businessId)
          .eq('status', 'live')
          .or(`expires_at.is.null,expires_at.gt.${now}`)
          .order('created_at', { ascending: false }),
      ]);

      setBusiness(businessData);
      setTasks(tasksData || []);
      setLoading(false);
    };

    fetchData();
  }, [businessId, user, navigate]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-[#F7F7F9]">
      {/* ── HEADER ───────────────────────────────────── */}
      <div className="bg-[#F7F7F9] border-b border-border/30">
        <div className="max-w-[640px] mx-auto px-5 pt-12 pb-8">
          {/* Back button */}
          <button
            onClick={() => navigate('/businesses')}
            className="flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {/* Business identity */}
          {business && (
            <div className="flex items-center gap-4">
              {/* Circular logo avatar */}
              <div className="relative flex-shrink-0">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center overflow-hidden"
                  style={{
                    background: business.logo_url
                      ? 'transparent'
                      : 'linear-gradient(135deg,#8A5CF6,#EC4899)',
                    boxShadow: '0 0 0 2px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.1)',
                  }}
                >
                  {business.logo_url ? (
                    <img
                      src={business.logo_url}
                      alt={business.business_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-xl">
                      {business.business_name.charAt(0)}
                    </span>
                  )}
                </div>
                {/* Live indicator dot */}
                <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-white" />
              </div>

              {/* Name + location */}
              <div>
                <h1 className="text-[22px] font-extrabold text-foreground leading-tight tracking-tight">
                  {business.business_name}
                </h1>
                <p className="flex items-center gap-1 text-[13px] text-muted-foreground font-medium mt-0.5">
                  <MapPin className="w-3 h-3" />
                  {business.location}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── TASK LIST ────────────────────────────────── */}
      <div className="max-w-[640px] mx-auto px-4 pt-5 pb-14">
        <TasksList tasks={tasks} />
      </div>
    </div>
  );
};

export default BusinessTasks;
