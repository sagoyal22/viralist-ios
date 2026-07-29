
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import QRCodeCard from '@/components/dashboard/QRCodeCard';
import QuickStatsCard from '@/components/dashboard/QuickStatsCard';
import QuickActionsCard from '@/components/dashboard/QuickActionsCard';
import RecentTasksCard from '@/components/dashboard/RecentTasksCard';
import { TaskSubmissionsOverview } from '@/components/dashboard/TaskSubmissionsOverview';
import { Link } from 'react-router-dom';
import { Eye, BarChart3, LogOut, Pencil } from 'lucide-react';
import { LogoUploadModal } from '@/components/LogoUploadModal';
import StoreSwitcher, { StoreOption } from '@/components/dashboard/StoreSwitcher';

const BusinessDashboard = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLogoModal, setShowLogoModal] = useState(false);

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
          .maybeSingle();

        if (businessError) throw businessError;
        if (!businessData) throw new Error('Business not found');
        setBusiness(businessData);

        // Fetch tasks + all stores this user can switch between
        const [tasksRes, storesRes] = await Promise.all([
          supabase
            .from('tasks')
            .select('*')
            .eq('business_id', businessId)
            .order('created_at', { ascending: false }),
          supabase
            .from('businesses')
            .select('id, business_name, logo_url')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true }),
        ]);

        if (tasksRes.error) throw tasksRes.error;
        setTasks(tasksRes.data || []);
        let ownedStores = (storesRes.data as StoreOption[]) || [];

        // Staff: gather every store belonging to the owner of the business
        // they were added to (staff get access to all of that account's stores)
        if (ownedStores.length === 0) {
          const { data: staffRows } = await supabase
            .from('business_staff')
            .select('businesses(user_id)')
            .eq('user_id', user.id)
            .eq('status', 'active');

          const ownerIds = Array.from(
            new Set(
              ((staffRows || [])
                .map((r: any) => r.businesses?.user_id)
                .filter(Boolean)) as string[]
            )
          );

          if (ownerIds.length > 0) {
            const { data: ownerStores } = await supabase
              .from('businesses')
              .select('id, business_name, logo_url')
              .in('user_id', ownerIds)
              .order('created_at', { ascending: true });
            ownedStores = (ownerStores as StoreOption[]) || [];
          }
        }


        setStores(
          ownedStores.length > 0
            ? ownedStores
            : [{
                id: businessData.id,
                business_name: businessData.business_name,
                logo_url: businessData.logo_url,
              } as StoreOption]
        );
      } catch (error: any) {
        console.error('Error fetching data:', error);
        navigate('/businesses');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [businessId, user, navigate]);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
      // Still navigate to auth page even if sign out fails
      navigate('/auth');
    }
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
    <div className="min-h-screen bg-white">
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        {/* Hero Banner */}
        <div className="rounded-2xl border border-black/10 bg-white shadow-md mb-8 overflow-hidden">
          {business.logo_url ? (
            <div className="relative h-48 md:h-56">
              <img 
                src={business.logo_url} 
                alt={`${business.business_name} banner`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setShowLogoModal(true)}
                aria-label="Edit business logo"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-95"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="relative h-48 md:h-56 bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center">
              <span className="text-gray-400 text-lg">Upload your business banner</span>
              <button
                onClick={() => setShowLogoModal(true)}
                aria-label="Upload business logo"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-95"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-3xl font-bold text-black mb-1">{business.business_name}</h1>
                <p className="text-gray-600 text-lg">{business.location}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {stores.length > 1 || business.user_id === user?.id ? (
                  <StoreSwitcher
                    stores={stores}
                    activeId={business.id}
                    canAddStore={business.user_id === user?.id}
                  />
                ) : null}
                <button
                  onClick={() => setShowLogoModal(true)}
                  aria-label="Edit business profile"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-black px-3 py-1.5 rounded-full border border-gray-300 hover:border-gray-400 bg-white active:scale-95 transition-all"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
              </div>
            </div>
          </div>
        </div>


        {/* Top Bar Actions */}
        <div className="flex flex-wrap gap-3 justify-end mb-8">
          <Button 
            asChild 
            className="rounded-full font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white px-6"
          >
            <Link to={`/business/${business.id}/preview`}>
              <Eye className="w-4 h-4 mr-2" />
              Preview Page
            </Link>
          </Button>
          <Button 
            asChild 
            variant="outline"
            className="rounded-full font-bold border-gray-300 bg-white hover:bg-gray-50 px-6"
          >
            <Link to={`/business/${business.id}/analytics`}>
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Link>
          </Button>
          <Button 
            onClick={handleSignOut}
            variant="outline"
            className="rounded-full font-bold border-gray-300 bg-white hover:bg-gray-50 px-6"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <QRCodeCard businessId={business.id} businessName={business.business_name} />
          <QuickStatsCard 
            activeTasks={activeTasks}
            totalTasks={tasks.length}
            isActive={business.is_active}
          />
          <QuickActionsCard businessId={business.id} canManageStaff={business.user_id === user?.id} />
        </div>

        <div className="mb-8">
          <RecentTasksCard tasks={tasks} businessId={business.id} />
        </div>

        <div className="w-full">
          <TaskSubmissionsOverview businessId={business.id} />
        </div>
      </div>

      {showLogoModal && (
        <LogoUploadModal
          businessId={business.id}
          currentLogoUrl={business.logo_url}
          currentBusinessName={business.business_name}
          onClose={() => setShowLogoModal(false)}
          onLogoUpdate={(logoUrl) => setBusiness({ ...business, logo_url: logoUrl })}
          onNameUpdate={(name) => setBusiness({ ...business, business_name: name })}
        />
      )}
    </div>
  );
};

export default BusinessDashboard;
