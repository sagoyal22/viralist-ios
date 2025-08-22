
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, ChevronDown, Building2, User, Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

const Businesses = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [loadingTasks, setLoadingTasks] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchBusinesses = async () => {
      const { data, error } = await supabase
        .from('businesses')
        .select(`
          *,
          tasks!inner(id, title, status, reward, description)
        `)
        .eq('is_active', true)
        .eq('tasks.status', 'live');

      if (data) {
        setBusinesses(data);
        setFilteredBusinesses(data);
      }
      setLoading(false);
    };

    fetchBusinesses();
  }, [user, navigate]);

  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setFilteredBusinesses(businesses);
      return;
    }

    const filtered = businesses.filter(business =>
      business.business_name.toLowerCase().includes(query.toLowerCase()) ||
      business.location.toLowerCase().includes(query.toLowerCase()) ||
      business.description?.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredBusinesses(filtered);
  };

  const handleClearFilters = () => {
    setFilteredBusinesses(businesses);
  };

  const handleProfileClick = () => {
    navigate('/profile');
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      // signOut function already handles redirect to '/'
    } catch (error) {
      console.error('Sign out error:', error);
      // Fallback redirect if signOut fails
      navigate('/');
    }
  };

  const toggleTaskExpansion = (businessId: string) => {
    setExpandedCard(expandedCard === businessId ? null : businessId);
  };

  const handleApplyNow = (taskId: string) => {
    if (!user) {
      // Redirect to auth with the task submission URL as next parameter
      navigate(`/auth?next=${encodeURIComponent(`/tasks/${taskId}/submit`)}`);
      return;
    }
    
    // Navigate directly to task submission
    navigate(`/tasks/${taskId}/submit`);
  };

  const isTaskFull = (task: any) => {
    // Check if task has maxParticipants and if it's reached
    return task.max_participants && task.current_participants >= task.max_participants;
  };

  const isTaskClosed = (task: any) => {
    // Check if task is closed or expired
    return task.status === 'closed' || task.status === 'expired';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-purple-500 mx-auto mb-3"></div>
          <p className="font-bricolage font-medium text-gray-600 text-sm">Loading businesses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1200px] mx-auto px-5 md:px-6 py-8">
        {/* Header - Compact */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4">
          <div className="mb-4 lg:mb-0">
            <h1 className="text-2xl font-bold text-black mb-1">
              Local Businesses
            </h1>
            <p className="text-sm text-gray-600">
              Complete fun social media tasks for businesses and earn rewards instantly.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleProfileClick}
              className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
              aria-label="Go to profile"
            >
              <User className="w-3.5 h-3.5 mr-1.5" />
              Profile
            </Button>
            <Button 
              onClick={handleSignOut}
              className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Search Section - Compact */}
        <div className="relative mt-3 mb-4">
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search businesses by name, location, or industry..."
              className="h-9 pl-10 pr-3 text-sm rounded-full border border-black/10 bg-white shadow-sm focus-within:ring-2 focus-within:ring-black/20"
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Business Cards Grid - Compact */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-3">
          {filteredBusinesses.map((business) => (
            <Card 
              key={business.id} 
              className="rounded-xl border border-black/10 bg-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg p-3 flex flex-col"
            >
              {/* Header Image - Compact */}
              <div className="w-full h-28 overflow-hidden bg-white relative rounded-lg mb-2">
                {business.logo_url ? (
                  <img 
                    src={business.logo_url} 
                    alt={`${business.business_name} header`} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-600">
                      {business.business_name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="space-y-2 flex-1 flex flex-col">
                {/* Business Info - Compact */}
                <h3 className="text-base font-semibold text-black leading-tight">{business.business_name}</h3>
                
                <div className="inline-flex items-center rounded-full bg-gray-100 text-gray-700 px-2 py-0.5 text-xs font-medium w-fit">
                  {business.industry}
                </div>
                
                <div className="flex items-center text-xs text-gray-600">
                  <MapPin className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                  <span>{business.location}</span>
                </div>
                
                {business.description && (
                  <p className="text-xs text-gray-600 line-clamp-2">{business.description}</p>
                )}
                
                {/* Active Tasks Button - Compact */}
                <div className="mt-auto pt-2">
                  <button 
                    onClick={() => toggleTaskExpansion(business.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 text-gray-700 px-2.5 py-1 text-xs font-medium hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-black/20 w-full justify-between"
                    aria-label={`Open tasks for ${business.business_name}`}
                    aria-expanded={expandedCard === business.id}
                    aria-controls={`tasks-${business.id}`}
                  >
                    <span>
                      {loadingTasks === business.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin inline" />
                          Loading...
                        </>
                      ) : (
                        `${business.tasks?.length || 0} Active Task${business.tasks?.length !== 1 ? 's' : ''}`
                      )}
                    </span>
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${expandedCard === business.id ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {/* Task Dropdown - Compact */}
                  {expandedCard === business.id && (
                    <div 
                      id={`tasks-${business.id}`}
                      className="mt-2 rounded-2xl border border-black/10 bg-white shadow-xl p-2"
                      role="region"
                      aria-label={`Tasks for ${business.business_name}`}
                    >
                      {business.tasks && business.tasks.length > 0 ? (
                        business.tasks.map((task: any, index: number) => {
                          const taskIsFull = isTaskFull(task);
                          const taskIsClosed = isTaskClosed(task);
                          const isDisabled = taskIsFull || taskIsClosed;
                          
                          return (
                            <div
                              key={task.id}
                              className="p-2.5 hover:bg-gray-50 rounded-lg mb-1.5 last:mb-0 transition-colors"
                            >
                              <div className="font-semibold text-xs text-black mb-1">{task.title}</div>
                              <div className="text-[11px] text-gray-600 mb-2 line-clamp-2">{task.description}</div>
                              <div className="flex items-center justify-between mb-2">
                                <div className="inline-flex items-center rounded-full bg-gray-100 text-gray-700 px-2 py-0.5 text-[11px] font-medium">
                                  ${task.reward}
                                </div>
                                {taskIsFull && (
                                  <div className="inline-flex items-center rounded-full bg-gray-100 text-gray-600 px-2 py-0.5 text-[11px]">
                                    Full
                                  </div>
                                )}
                                {taskIsClosed && (
                                  <div className="inline-flex items-center rounded-full bg-red-100 text-red-600 px-2 py-0.5 text-[11px]">
                                    Closed
                                  </div>
                                )}
                              </div>
                              <Button
                                onClick={() => handleApplyNow(task.id)}
                                disabled={isDisabled}
                                className="w-full rounded-full border border-black/10 bg-white px-3 py-1.5 text-[11px] font-medium hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                aria-label={`Apply now for task: ${task.title}`}
                              >
                                {taskIsFull ? 'Full' : taskIsClosed ? 'Closed' : 'Apply Now'}
                              </Button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-3 text-gray-500 text-center text-xs">
                          No active tasks available
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State - Scaled Down */}
        {filteredBusinesses.length === 0 && businesses.length > 0 && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bricolage font-bold text-[#2a2a2a] mb-3">No businesses found</h3>
              <p className="text-gray-600 mb-6 font-bricolage text-sm">Try adjusting your search or explore all available businesses</p>
              <Button 
                onClick={handleClearFilters} 
                className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 py-2.5 text-base rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}

        {businesses.length === 0 && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bricolage font-bold text-[#2a2a2a] mb-3">No Active Businesses</h3>
              <p className="text-gray-600 font-bricolage text-sm">Check back soon for new business opportunities!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Businesses;
