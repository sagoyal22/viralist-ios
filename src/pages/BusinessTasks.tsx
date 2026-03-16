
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
      <div className="relative overflow-hidden">
        {/* gradient bg */}
        <div
          className="absolute inset-0"
          style={{
            background: business?.logo_url
              ? 'linear-gradient(160deg, #1a1a2e 0%, #2d1b4e 50%, #1a1a2e 100%)'
              : 'linear-gradient(160deg, #7C3AED 0%, #DB2777 55%, #F97316 100%)',
          }}
        />

        {/* logo blurred bg glow — only when logo exists */}
        {business?.logo_url && (
          <div
            className="absolute inset-0 opacity-20 bg-cover bg-center blur-2xl scale-110"
            style={{ backgroundImage: `url(${business.logo_url})` }}
          />
        )}

        {/* subtle noise overlay for texture */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }} />

        {/* gradient fade to page bg at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-b from-transparent to-[#F7F7F9]" />

        <div className="relative max-w-[640px] mx-auto px-5 pt-12 pb-10">
          {/* Back button */}
          <button
            onClick={() => navigate('/businesses')}
            className="flex items-center gap-1 text-[13px] font-medium text-white/60 hover:text-white/90 mb-6 transition-colors"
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
                    boxShadow: '0 0 0 3px rgba(255,255,255,0.25), 0 4px 20px rgba(0,0,0,0.3)',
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
                <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-white/30" />
              </div>

              {/* Name + location */}
              <div>
                <h1 className="text-[22px] font-extrabold text-white leading-tight tracking-tight">
                  {business.business_name}
                </h1>
                <p className="flex items-center gap-1 text-[13px] text-white/55 font-medium mt-0.5">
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
