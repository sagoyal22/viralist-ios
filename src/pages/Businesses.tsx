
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
    <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pt-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div className="max-w-4xl mb-4 lg:mb-0">
            <h1 className="text-2xl font-bricolage font-bold text-[#2a2a2a] leading-tight mb-3">
              Local Businesses
            </h1>
            <p className="text-sm font-bricolage text-gray-600 leading-relaxed">
              Complete fun social media tasks for businesses and earn rewards instantly.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              onClick={handleProfileClick}
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-3 py-1 text-xs rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
              aria-label="Go to profile"
            >
              <User className="w-3 h-3 mr-1" />
              Profile
            </Button>
            <Button 
              onClick={handleSignOut}
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-3 py-1 text-xs rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Search Section */}
        <div className="relative mb-6">
          <div className="rounded-full border border-gray-200 bg-white shadow-sm focus-within:ring-2 focus-within:ring-black/20 max-w-lg mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search businesses by name, location, or industry..."
                className="h-9 pl-9 pr-3 text-sm font-bricolage border-0 bg-transparent focus:ring-0 focus:outline-none rounded-full"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Businesses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-fit" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          {filteredBusinesses.map((business) => (
            <Card 
              key={business.id} 
              className="group overflow-hidden p-3 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 flex flex-col max-w-[380px] mx-auto w-full"
            >
              {/* Business Image */}
              <div className="w-full h-28 overflow-hidden bg-white relative rounded-lg mb-3">
                {business.logo_url ? (
                  <img 
                    src={business.logo_url} 
                    alt={`${business.business_name} header`} 
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
                    <span className="text-3xl font-bricolage font-bold text-gray-600">
                      {business.business_name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col flex-1 space-y-2">
                {/* Business Metadata */}
                <div>
                  <h3 className="font-bricolage font-semibold text-base text-black mb-1 leading-tight">{business.business_name}</h3>
                </div>
                
                <div className="flex justify-start">
                  <span className="inline-flex items-center rounded-full bg-gray-100 text-gray-700 px-2 py-0.5 text-xs font-medium">
                    {business.industry}
                  </span>
                </div>
                
                <div className="flex items-center text-gray-600 text-xs font-bricolage">
                  <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                  <span>{business.location}</span>
                </div>
                
                {business.description && (
                  <p className="text-gray-600 text-xs mb-2 line-clamp-2 font-bricolage leading-relaxed">{business.description}</p>
                )}
                
                 {/* Active Tasks Button */}
                <div className="mt-auto">
                  <button 
                    onClick={() => toggleTaskExpansion(business.id)}
                    className="inline-flex items-center justify-center gap-1.5 w-full rounded-full bg-gray-100 text-gray-700 px-2.5 py-1 text-xs font-medium hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-black/20 transition-all"
                    aria-label={`Open tasks for ${business.business_name}`}
                    aria-expanded={expandedCard === business.id}
                    aria-controls={`tasks-${business.id}`}
                  >
                    <span className="font-bold">
                      {loadingTasks === business.id ? (
                        <>
                          <Loader2 className="w-3 h-3 mr-1 animate-spin inline" />
                          Loading...
                        </>
                      ) : (
                        `${business.tasks?.length || 0} Active Task${business.tasks?.length !== 1 ? 's' : ''}`
                      )}
                    </span>
                    <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${expandedCard === business.id ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {/* Task Dropdown - Expanded State */}
                  {expandedCard === business.id && (
                    <div 
                      id={`tasks-${business.id}`}
                      className="mt-3 bg-white border border-gray-200 shadow-xl rounded-xl p-3 z-50"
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
                              className="p-3 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 rounded-lg mb-2 last:mb-0 transition-colors duration-200 border border-gray-100"
                            >
                              <div className="font-bricolage font-bold text-sm text-[#2a2a2a] mb-2">{task.title}</div>
                              <div className="text-xs text-gray-600 mb-3 font-bricolage leading-relaxed line-clamp-2">{task.description}</div>
                              <div className="flex items-center justify-between mb-3">
                                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bricolage font-medium px-2 py-1 rounded-full text-xs">
                                  ${task.reward}
                                </Badge>
                                {taskIsFull && (
                                  <Badge variant="secondary" className="text-xs">
                                    Full
                                  </Badge>
                                )}
                                {taskIsClosed && (
                                  <Badge variant="destructive" className="text-xs">
                                    Closed
                                  </Badge>
                                )}
                              </div>
                              <Button
                                onClick={() => handleApplyNow(task.id)}
                                disabled={isDisabled}
                                className="w-full bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium text-xs py-2 rounded-full shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                                aria-label={`Apply now for task: ${task.title}`}
                              >
                                {taskIsFull ? 'Full' : taskIsClosed ? 'Closed' : 'Apply Now'}
                              </Button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-4 text-gray-500 font-bricolage text-center text-sm rounded-lg">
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
