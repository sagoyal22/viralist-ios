
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import TasksList from '@/components/tasks/TasksList';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { MapPin, ChevronLeft, ChevronRight } from 'lucide-react';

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
          <div className="max-w-[640px] mx-auto px-4 pt-12 pb-5">
          {/* Back button */}
          <button
            onClick={() => navigate('/businesses')}
            className="flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
        

        {/* Business identity card */}
{business && (
  <button
    type="button"
    onClick={() => {
      const query = encodeURIComponent(
        `${business.business_name} ${business.location}`
      );

      window.open(
        `https://www.google.com/maps/search/?api=1&query=${query}`,
        '_blank'
      );
    }}
    className="w-full overflow-hidden rounded-[26px] bg-white border border-black/[0.05] shadow-[0_10px_30px_rgba(0,0,0,0.08)] active:scale-[0.985] transition-transform"
  >
    {/* Logo / image area */}
    <div className="w-full bg-white flex items-center justify-center px-6 pt-5 pb-4 border-b border-black/[0.05]">
      <div className="relative">
        <div
          className="w-[92px] h-[92px] rounded-full flex items-center justify-center overflow-hidden"
          style={{
            background: business.logo_url
              ? 'transparent'
              : 'linear-gradient(135deg,#8A5CF6,#EC4899)',
            boxShadow:
              '0 0 0 2px rgba(0,0,0,0.06), 0 5px 16px rgba(0,0,0,0.10)',
          }}
        >
          {business.logo_url ? (
            <img
              src={business.logo_url}
              alt={business.business_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-white font-bold text-3xl">
              {business.business_name.charAt(0)}
            </span>
          )}
        </div>

        <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-400 border-[3px] border-white" />
      </div>
    </div>

    {/* Business information */}
    <div className="px-5 pt-4 pb-5 text-center">
      <h1 className="text-[23px] font-extrabold text-foreground leading-tight tracking-tight">
        {business.business_name}
      </h1>

      <div className="mt-2 flex items-center justify-center gap-1.5 text-[14px] text-muted-foreground font-medium">
        <MapPin className="w-4 h-4 shrink-0" />
        <span>{business.location}</span>
      </div>

      <p className="mt-2 text-[11px] font-medium text-purple-500">
        Tap for directions
      </p>
    </div>
  </button>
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
