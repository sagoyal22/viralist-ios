
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { formatRewardDisplay } from '@/utils/rewardDisplay';
import { 
  CheckCircle, 
  MapPin, 
  Copy, 
  Store,
  Calendar,
  Gift,
  User,
  ChevronDown,
  ChevronUp,
  Check
} from 'lucide-react';
import { format } from 'date-fns';

interface Voucher {
  id: string;
  code: string;
  status: 'active' | 'redeemed';
  approved_at: string;
  redeemed_at?: string;
  business_name_snapshot?: string;
  business_city_snapshot?: string;
  task_title_snapshot?: string;
  task: {
    id: string;
    title: string;
    reward: number;
    reward_description: string;
    business: {
      id: string;
      business_name: string;
      location: string;
      logo_url?: string;
    };
  } | null;
}

const Rewards = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth?next=/rewards');
      return;
    }
    
    fetchVouchers();
  }, [user, navigate]);

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      
      const { data: voucherData, error: voucherError } = await supabase
        .from('vouchers')
        .select(`
          id,
          code,
          status,
          approved_at,
          redeemed_at,
          task_id,
          business_id,
          business_name_snapshot,
          business_city_snapshot,
          task_title_snapshot
        `)
        .eq('influencer_id', user?.id)
        .order('approved_at', { ascending: false });

      if (voucherError) throw voucherError;

      const vouchersWithDetails = await Promise.all(
        (voucherData || []).map(async (voucher) => {
          const { data: taskData } = await supabase
            .from('tasks')
            .select(`
              id,
              title,
              reward,
              reward_description,
              business:businesses (
                id,
                business_name,
                location,
                logo_url
              )
            `)
            .eq('id', voucher.task_id)
            .maybeSingle();

          return {
            ...voucher,
            task: taskData
          } as Voucher;
        })
      );

      setVouchers(vouchersWithDetails);
    } catch (error: any) {
      console.error('Error fetching vouchers:', error);
      toast({
        title: "Error",
        description: "Could not load rewards",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copied!",
      description: "Voucher code copied to clipboard",
    });
  };

  const toggleExpanded = (id: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getStatusBadge = (status: string, mobile = false) => {
    const sizeClasses = mobile ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1';
    switch (status) {
      case 'active':
        return (
          <Badge className={`bg-green-100 text-green-800 hover:bg-green-100 ${sizeClasses}`}>
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case 'redeemed':
        return (
          <Badge className={`bg-blue-100 text-blue-800 hover:bg-blue-100 ${sizeClasses}`}>
            <CheckCircle className="w-3 h-3 mr-1" />
            Redeemed
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getVouchersByStatus = (status: string) => {
    return vouchers.filter(voucher => voucher.status === status);
  };

  const renderVoucherCard = (voucher: Voucher) => {
    const isExpanded = expandedCards.has(voucher.id);
    const isCopied = copiedId === voucher.id;
    const businessName = voucher.business_name_snapshot || voucher.task?.business?.business_name || 'Unknown Business';
    const location = voucher.business_city_snapshot || voucher.task?.business?.location;
    const taskTitle = voucher.task_title_snapshot || voucher.task?.title || 'Unknown Task';

    return (
      <Card 
        key={voucher.id} 
        className="rounded-2xl border border-black/6 shadow-sm overflow-hidden hover:shadow-md transition-shadow animate-fade-in"
      >
        {/* Card Header */}
        <CardHeader className="bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 border-b border-black/6 p-3 sm:pb-4 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              {/* Business Logo */}
              {voucher.task?.business?.logo_url ? (
                <img 
                  src={voucher.task.business.logo_url} 
                  alt={`${businessName} logo`}
                  className="w-9 h-9 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl object-cover border border-black/10 flex-shrink-0"
                />
              ) : (
                <div className="w-9 h-9 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0">
                  <Store className="w-4 h-4 sm:w-8 sm:h-8 text-purple-600" />
                </div>
              )}
              
              {/* Business Info */}
              <div className="min-w-0 flex-1">
                <h3 className="text-sm sm:text-lg font-bricolage font-semibold text-black truncate">
                  {businessName}
                </h3>
                {location && (
                  <div className="flex items-center text-[#111318] mt-0.5">
                    <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-0.5 sm:mr-1 flex-shrink-0" />
                    <span className="text-[11px] sm:text-sm truncate">{location}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Status Badge — smaller on mobile */}
            <span className="md:hidden shrink-0">{getStatusBadge(voucher.status, true)}</span>
            <span className="hidden md:block shrink-0">{getStatusBadge(voucher.status)}</span>
          </div>
        </CardHeader>

        <CardContent className="p-3 sm:p-6">
          {/* Mobile: collapsible details toggle */}
          <button
            onClick={() => toggleExpanded(voucher.id)}
            className="flex items-center justify-between w-full text-left mb-2 md:hidden min-h-[44px]"
          >
            <span className="text-xs text-black/50 font-medium">
              {isExpanded ? 'Hide details' : 'Details'}
            </span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-black/40" /> : <ChevronDown className="w-3.5 h-3.5 text-black/40" />}
          </button>

          {/* Task Details — collapsed on mobile by default */}
          <div className={`md:!block md:!max-h-none md:!opacity-100 md:mb-4 overflow-hidden transition-all duration-200 ${isExpanded ? 'max-h-[200px] opacity-100 mb-3' : 'max-h-0 opacity-0 mb-0 md:mb-4'}`}>
            <h4 className="text-xs sm:text-lg font-bricolage font-semibold text-black mb-1 sm:mb-2 leading-tight">
              {taskTitle}
            </h4>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1 text-[11px] sm:text-sm text-[#111318]">
              <div className="flex items-center">
                <Gift className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" />
                <span className="font-medium">
                  Reward: {voucher.task ? formatRewardDisplay(voucher.task) : 'Unknown'}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" />
                <span>
                  {voucher.status === 'redeemed' && voucher.redeemed_at 
                    ? `Redeemed ${format(new Date(voucher.redeemed_at), 'MMM d, yyyy')}`
                    : `Issued ${format(new Date(voucher.approved_at), 'MMM d, yyyy')}`
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Voucher Code Display */}
          <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 rounded-xl p-2.5 sm:p-4 mb-2 sm:mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] sm:text-xs font-medium text-[#111318]">VOUCHER CODE</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyToClipboard(voucher.id, voucher.code)}
                className="h-7 px-2 text-xs hover:bg-white/50 min-w-[60px]"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3 h-3 mr-1 text-green-600" />
                    <span className="text-green-600">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <div className="text-xl sm:text-2xl font-mono font-bold text-center py-1 sm:py-2 bg-white rounded-lg">
              {voucher.code}
            </div>
          </div>

          {voucher.status === 'active' && (
            <div className="text-center">
              {/* Mobile: compact helper */}
              <p className="text-[11px] text-black/40 md:hidden">Show this code in-store to redeem</p>
              {/* Desktop: full text */}
              <p className="text-sm text-[#111318] mb-2 hidden md:block">
                Show this code at the business to redeem your reward
              </p>
            </div>
          )}

          {voucher.status === 'redeemed' && (
            <div className="text-center text-blue-600">
              <div className="flex items-center justify-center">
                <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
                <span className="text-xs sm:text-sm font-medium">Successfully Redeemed!</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderEmptyState = (status: string) => {
    const emptyStates = {
      active: {
        icon: <Gift className="w-10 h-10 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-purple-400" />,
        title: "No Active Vouchers",
        description: "Complete tasks to earn rewards! Browse local businesses and start earning today.",
        buttonText: "Browse Businesses",
        buttonAction: () => navigate('/businesses')
      },
      redeemed: {
        icon: <CheckCircle className="w-10 h-10 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-blue-400" />,
        title: "No Redeemed Vouchers Yet",
        description: "Your redeemed vouchers will appear here once you start using them in stores.",
        buttonText: "View Active Vouchers",
        buttonAction: () => setActiveTab('active')
      }
    };

    const state = emptyStates[status as keyof typeof emptyStates];

    return (
      <Card className="text-center py-8 sm:py-12 rounded-2xl border border-black/6 shadow-sm">
        <CardContent className="pt-4 sm:pt-6">
          <div className="animate-fade-in">
            {state.icon}
            <h3 className="text-base sm:text-xl font-bricolage font-semibold text-black mb-1.5 sm:mb-2">
              {state.title}
            </h3>
            <p className="text-xs sm:text-base text-[#111318] mb-4 sm:mb-6 max-w-md mx-auto">
              {state.description}
            </p>
            <Button 
              onClick={state.buttonAction}
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 text-white font-medium px-6 sm:px-8 text-sm"
            >
              {state.buttonText}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600 mx-auto mb-4"></div>
          <p className="text-purple-700 font-medium">Loading your rewards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-4 sm:mb-8">
          <div className="flex items-center justify-between mb-1 sm:mb-2">
            <h1 className="text-xl sm:text-4xl font-bricolage font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">
              My Rewards
            </h1>
            {/* Desktop: full button */}
            <Button
              onClick={() => navigate('/profile')}
              variant="outline"
              size="sm"
              className="border-purple-200 hover:bg-white/50 text-purple-700 text-sm hidden md:flex"
            >
              <User className="w-3.5 h-3.5 mr-1" />
              Profile
            </Button>
            {/* Mobile: icon button */}
            <button
              onClick={() => navigate('/profile')}
              className="w-9 h-9 rounded-full bg-white/60 border border-purple-200 flex items-center justify-center hover:bg-white/80 transition-colors md:hidden"
              aria-label="Go to profile"
            >
              <User className="w-4 h-4 text-purple-700" />
            </button>
          </div>
          <p className="text-xs sm:text-lg text-purple-700 font-medium">
            Your voucher codes are ready to use in-store!
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4 sm:mb-8 bg-white/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-0.5 sm:p-1 sticky top-0 z-10 md:static">
            <TabsTrigger 
              value="active" 
              className="rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm py-1.5 sm:py-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white data-[state=inactive]:text-black/40"
            >
              Active ({getVouchersByStatus('active').length})
            </TabsTrigger>
            <TabsTrigger 
              value="redeemed"
              className="rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm py-1.5 sm:py-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white data-[state=inactive]:text-black/40"
            >
              Redeemed ({getVouchersByStatus('redeemed').length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-3 sm:space-y-6">
            {getVouchersByStatus('active').length === 0 ? (
              renderEmptyState('active')
            ) : (
              <div className="space-y-3 sm:space-y-6">
                {getVouchersByStatus('active').map(renderVoucherCard)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="redeemed" className="space-y-3 sm:space-y-6">
            {getVouchersByStatus('redeemed').length === 0 ? (
              renderEmptyState('redeemed')
            ) : (
              <div className="space-y-3 sm:space-y-6">
                {getVouchersByStatus('redeemed').map(renderVoucherCard)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Rewards;
