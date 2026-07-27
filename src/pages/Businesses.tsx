
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, ChevronRight, Building2, User, Search, LogOut, Bookmark } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { RequestBusinessDialog } from '@/components/businesses/RequestBusinessDialog';
import { useSavedBusinesses } from '@/hooks/useSavedBusinesses';
import { FilterChips, FilterChipOption } from '@/components/businesses/FilterChips';

const TASK_FILTERS: FilterChipOption[] = [
  { id: 'all', label: 'All' },
  { id: 'story', label: 'Story' },
  { id: 'reel', label: 'Reel' },
  { id: 'tiktok', label: 'TikTok' },
];

const matchesTaskFilter = (task: any, filter: string) => {
  if (filter === 'all') return true;
  const formats: string[] = (task?.content_formats || []).map((f: string) => f.toLowerCase());
  if (filter === 'tiktok') return task?.platform === 'tiktok';
  if (filter === 'story') return formats.some((f) => f.startsWith('stor'));
  if (filter === 'reel') return formats.some((f) => f.startsWith('reel'));
  return true;
};

const Businesses = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { isSaved, toggleSaved } = useSavedBusinesses();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [taskFilter, setTaskFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState<string>('');
  const [activeRewardCount, setActiveRewardCount] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      const [businessesRes, influencerRes, vouchersRes] = await Promise.all([
        supabase
          .from('businesses')
          .select(`*, tasks!inner(id, title, status, reward, description, reward_description, platform, content_formats)`)
          .eq('is_active', true)
          .eq('tasks.status', 'live'),
        supabase
          .from('influencers')
          .select('full_name')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('vouchers')
          .select('*', { count: 'exact', head: true })
          .eq('influencer_id', user.id)
          .eq('status', 'active')
      ]);

      if (businessesRes.data) {
        setBusinesses(businessesRes.data);
      }
      if (influencerRes.data?.full_name) {
        setFirstName(influencerRes.data.full_name.split(' ')[0]);
      }
      setActiveRewardCount(vouchersRes.count || 0);
      setLoading(false);
    };

    fetchData();
  }, [user, navigate]);

  const filteredBusinesses = useMemo(() => {
    const byType = taskFilter === 'all'
      ? businesses
      : businesses.filter((business) =>
          (business.tasks || []).some((task: any) => matchesTaskFilter(task, taskFilter))
        );

    const query = searchQuery.trim().toLowerCase();
    if (!query) return byType;

    return byType.filter((business) =>
      business.business_name?.toLowerCase().includes(query) ||
      business.location?.toLowerCase().includes(query) ||
      business.description?.toLowerCase().includes(query)
    );
  }, [businesses, taskFilter, searchQuery]);

  const handleSearch = (query: string) => setSearchQuery(query);

  const handleClearFilters = () => {
    setTaskFilter('all');
    setSearchQuery('');
  };

  const handleProfileClick = () => {
    navigate('/profile');
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
      navigate('/');
    }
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
    <div className="min-h-screen bg-background pb-28 sm:pb-0 overflow-x-hidden">
      {/* Mobile gradient hero header */}
      <div className="sm:hidden bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 px-4 pt-12 pb-6 rounded-b-3xl shadow-lg shadow-purple-500/15">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h1 className="text-2xl font-bricolage font-bold text-white leading-tight mb-1">
              Local Businesses
            </h1>
            <p className="text-sm font-bricolage text-white/80 leading-snug">
              Hey{firstName ? ` ${firstName}` : ''}!
            </p>
            <p className="text-sm font-bricolage text-white/80 leading-snug">
              Complete tasks & earn rewards
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleProfileClick}
              className="relative w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
              aria-label="Go to profile"
            >
              <User className="w-4 h-4 text-white" />
              {activeRewardCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold border-2 border-purple-600 animate-bounce-once">
                  {activeRewardCount}
                </span>
              )}
            </button>
            <button
              onClick={handleSignOut}
              className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
        {/* Search inside gradient */}
        <div className="relative mt-2">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-purple-300 w-4 h-4" />
          <Input
            placeholder="Search businesses..."
            value={searchQuery}
            className="pl-10 pr-4 py-2.5 text-sm font-bricolage border-0 bg-white/20 backdrop-blur-sm text-white placeholder:text-white/60 focus:ring-2 focus:ring-white/40 focus:outline-none rounded-xl"
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Task type filters (mobile) */}
      <div className="sm:hidden px-4 mt-3.5">
        <FilterChips
          options={TASK_FILTERS}
          value={taskFilter}
          onChange={setTaskFilter}
          ariaLabel="Filter by task type"
        />
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-12">
        {/* Desktop Header */}
        <div className="hidden sm:flex items-start justify-between mb-12">
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-5xl font-bricolage font-semibold text-foreground leading-tight mb-4">
              Local Businesses
            </h1>
            <p className="text-lg font-bricolage text-muted-foreground leading-relaxed">
              Complete fun social media tasks and earn rewards instantly.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              onClick={handleProfileClick}
              size="sm"
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 py-2 text-sm rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
              aria-label="Go to profile"
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button 
              onClick={handleSignOut}
              size="sm"
              className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-6 py-2 text-sm rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02]"
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Desktop Search */}
        <div className="hidden sm:block relative mb-12">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 p-1 max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search businesses..."
                value={searchQuery}
                className="pl-10 pr-4 py-3 text-sm font-bricolage border-0 bg-transparent focus:ring-2 focus:ring-purple-500 focus:outline-none rounded-lg"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-3.5 flex justify-center">
            <FilterChips
              options={TASK_FILTERS}
              value={taskFilter}
              onChange={setTaskFilter}
              ariaLabel="Filter by task type"
              className="justify-center"
            />
          </div>
        </div>

        {/* Businesses Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          {filteredBusinesses.map((business) => (
            <Card 
              key={business.id} 
              onClick={() => navigate(`/business/${business.id}/tasks`)}
              className="group relative overflow-hidden bg-white border border-black/6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:border-black/8 cursor-pointer
                flex flex-row sm:flex-col max-w-[380px] mx-auto w-full"
            >
              <button
                onClick={(e) => { e.stopPropagation(); toggleSaved(business.id); }}
                aria-label={isSaved(business.id) ? 'Remove from saved' : 'Save business'}
                aria-pressed={isSaved(business.id)}
                className="absolute top-2 right-2 z-10 w-9 h-9 min-w-[36px] rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center active:scale-95 transition-transform"
              >
                <Bookmark
                  className={isSaved(business.id) ? 'w-[18px] h-[18px] text-purple-600' : 'w-[18px] h-[18px] text-gray-500'}
                  fill={isSaved(business.id) ? 'currentColor' : 'none'}
                />
              </button>

              {/* Image — square thumbnail on mobile, banner on desktop */}

              <div className="w-[110px] h-[110px] sm:w-full sm:h-36 lg:h-44 overflow-hidden bg-gray-50 flex-shrink-0 rounded-l-2xl sm:rounded-l-none sm:rounded-t-2xl">
                {business.logo_url ? (
                  <img 
                    src={business.logo_url} 
                    alt={`${business.business_name} header`} 
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-3xl sm:text-6xl font-bricolage font-bold text-gray-400">
                      {business.business_name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              
              <CardContent className="p-2.5 sm:p-4 flex flex-col flex-1 min-w-0 justify-center">
                {/* Business name + task count row on mobile */}
                <div className="flex items-start justify-between gap-2 pr-9 sm:pr-0 sm:block">
                  <h3 className="font-bricolage font-bold text-[15px] sm:text-xl text-foreground leading-tight truncate">{business.business_name}</h3>
                  <span className="sm:hidden text-[11px] font-bold text-muted-foreground whitespace-nowrap bg-muted px-2.5 py-1 rounded-full flex-shrink-0">
                    {business.tasks?.length || 0} {business.tasks?.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                {/* Category + Location */}
                <div className="flex items-center gap-1.5 mt-1 sm:mt-2 sm:flex-col sm:items-start sm:gap-0">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bricolage font-medium px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs sm:mb-2 h-5 sm:h-auto">
                    {business.industry}
                  </Badge>
                  <div className="flex items-center text-muted-foreground text-[11px] sm:text-sm font-bricolage min-w-0">
                    <MapPin className="w-3 h-3 mr-0.5 flex-shrink-0" />
                    <span className="truncate">{business.location}</span>
                  </div>
                </div>
                
                {/* Description — hidden on mobile, visible on desktop */}
                {business.description && (
                  <p className="hidden sm:block text-muted-foreground text-sm mb-4 line-clamp-2 font-bricolage leading-relaxed mt-2">{business.description}</p>
                )}
                
                {/* Active Tasks button — desktop only */}
                <div className="mt-auto hidden sm:block">
                  <Button 
                    onClick={(e) => { e.stopPropagation(); navigate(`/business/${business.id}/tasks`); }}
                    className="w-full justify-between bg-muted hover:bg-muted/80 text-muted-foreground font-medium text-sm py-3 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 h-auto min-h-[44px]"
                    aria-label={`View tasks for ${business.business_name}`}
                  >
                    <span className="font-bold">
                      {`${business.tasks?.length || 0} task${business.tasks?.length !== 1 ? 's' : ''}`}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredBusinesses.length === 0 && businesses.length > 0 && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bricolage font-bold text-[#2a2a2a] mb-3">
                {taskFilter === 'all'
                  ? 'No businesses found'
                  : `No ${TASK_FILTERS.find((f) => f.id === taskFilter)?.label} tasks available`}
              </h3>
              <p className="text-gray-600 mb-6 font-bricolage text-sm">Try another filter or check back later for new opportunities.</p>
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

        {/* Request a business CTA */}
        <div className="flex justify-center mt-8">
          <RequestBusinessDialog
            trigger={
              <Button className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-bricolage font-medium px-6 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                + Request business
              </Button>
            }
          />
        </div>

        {/* Footer caption */}
        <p className="text-center text-sm font-bricolage text-foreground/50 mt-6 mb-8">
          More businesses coming soon, stay tuned
        </p>

      </div>

    </div>
  );
};

export default Businesses;
