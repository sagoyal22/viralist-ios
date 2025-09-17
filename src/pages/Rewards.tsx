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
  Eye, 
  Store,
  Calendar,
  Gift,
  User,
  XCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';

interface Voucher {
  id: string;
  code: string;
  status: 'active' | 'redeemed' | 'expired';
  approved_at: string;
  redeemed_at?: string;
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
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('active');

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
      
      // First expire any old vouchers
      await supabase.rpc('expire_old_vouchers');
      
      // Fetch all vouchers for this influencer
      const { data: voucherData, error: voucherError } = await supabase
        .from('vouchers')
        .select(`
          id,
          code,
          status,
          approved_at,
          redeemed_at,
          task_id,
          business_id
        `)
        .eq('influencer_id', user?.id)
        .order('approved_at', { ascending: false });

      if (voucherError) throw voucherError;

      // For each voucher, fetch the related task and business data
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
        description: "Failed to load your rewards",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Voucher code copied to clipboard",
    });
  };

  const toggleExpanded = (voucherId: string) => {
    setExpandedCard(expandedCard === voucherId ? null : voucherId);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 px-3 py-1">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case 'redeemed':
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 px-3 py-1">
            <CheckCircle className="w-3 h-3 mr-1" />
            Redeemed
          </Badge>
        );
      case 'expired':
        return (
          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 px-3 py-1">
            <Clock className="w-3 h-3 mr-1" />
            Expired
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
    const isExpanded = expandedCard === voucher.id;
    
    return (
      <Card 
        key={voucher.id} 
        className="rounded-2xl border border-black/6 shadow-sm overflow-hidden hover:shadow-md transition-shadow animate-fade-in"
      >
        {/* Card Header */}
        <CardHeader className="bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 border-b border-black/6 pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              {/* Business Logo */}
              {voucher.task?.business?.logo_url ? (
                <img 
                  src={voucher.task.business.logo_url} 
                  alt={`${voucher.task.business.business_name} logo`}
                  className="w-16 h-16 rounded-2xl object-cover border border-black/10"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                  <Store className="w-8 h-8 text-purple-600" />
                </div>
              )}
              
              {/* Business Info */}
              <div>
                <h3 className="text-lg font-bricolage font-semibold text-black">
                  {voucher.task?.business?.business_name || 'Unknown Business'}
                </h3>
                {voucher.task?.business?.location && (
                  <div className="flex items-center text-[#111318] mt-1">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{voucher.task.business.location}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Status Badge */}
            {getStatusBadge(voucher.status)}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* Task Details */}
          <div className="mb-4">
            <h4 className="text-lg font-bricolage font-semibold text-black mb-2">
              {voucher.task?.title || 'Unknown Task'}
            </h4>
            <div className="flex items-center justify-between text-sm text-[#111318]">
              <div className="flex items-center">
                <Gift className="w-4 h-4 mr-1" />
                <span className="font-medium">
                  Reward: {voucher.task ? formatRewardDisplay(voucher.task) : 'Unknown'}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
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
          <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-[#111318]">VOUCHER CODE</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyToClipboard(voucher.code)}
                className="h-6 px-2 text-xs hover:bg-white/50"
              >
                <Copy className="w-3 h-3 mr-1" />
                Copy
              </Button>
            </div>
            <div className="text-2xl font-mono font-bold text-center py-2 bg-white rounded-lg">
              {voucher.code}
            </div>
          </div>

          {voucher.status === 'active' && (
            <div className="text-center">
              <p className="text-sm text-[#111318] mb-2">
                Show this code at the business to redeem your reward
              </p>
              <div className="flex items-center justify-center text-xs text-purple-600">
                <Sparkles className="w-3 h-3 mr-1" />
                Expires 30 days after issue
              </div>
            </div>
          )}

          {voucher.status === 'expired' && (
            <div className="text-center text-gray-500">
              <p className="text-sm">This voucher has expired</p>
            </div>
          )}

          {voucher.status === 'redeemed' && (
            <div className="text-center text-blue-600">
              <div className="flex items-center justify-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                <span className="text-sm font-medium">Successfully Redeemed!</span>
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
        icon: <Gift className="w-16 h-16 mx-auto mb-4 text-purple-400" />,
        title: "No Active Vouchers",
        description: "Complete tasks to earn rewards! Browse local businesses and start earning today.",
        buttonText: "Browse Businesses",
        buttonAction: () => navigate('/businesses')
      },
      redeemed: {
        icon: <CheckCircle className="w-16 h-16 mx-auto mb-4 text-blue-400" />,
        title: "No Redeemed Vouchers Yet",
        description: "Your redeemed vouchers will appear here once you start using them in stores.",
        buttonText: "View Active Vouchers",
        buttonAction: () => setActiveTab('active')
      },
      expired: {
        icon: <Clock className="w-16 h-16 mx-auto mb-4 text-gray-400" />,
        title: "No Expired Vouchers",
        description: "Expired vouchers will appear here. Remember to use your vouchers within 30 days!",
        buttonText: "View Active Vouchers", 
        buttonAction: () => setActiveTab('active')
      }
    };

    const state = emptyStates[status as keyof typeof emptyStates];

    return (
      <Card className="text-center py-12 rounded-2xl border border-black/6 shadow-sm">
        <CardContent className="pt-6">
          <div className="animate-fade-in">
            {state.icon}
            <h3 className="text-xl font-bricolage font-semibold text-black mb-2">
              {state.title}
            </h3>
            <p className="text-[#111318] mb-6 max-w-md mx-auto">
              {state.description}
            </p>
            <Button 
              onClick={state.buttonAction}
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 text-white font-medium px-8"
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
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8 relative">
          <div className="absolute top-0 right-0">
            <Button
              onClick={() => navigate('/profile')}
              variant="outline"
              className="border-purple-200 hover:bg-white/50 text-purple-700"
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
          </div>
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bricolage font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent mb-2">
              My Rewards
            </h1>
            <p className="text-lg text-purple-700 font-medium">
              Your voucher codes are ready to use in-store!
            </p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white/50 backdrop-blur-sm rounded-2xl p-1">
            <TabsTrigger 
              value="active" 
              className="rounded-xl font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
            >
              Active ({getVouchersByStatus('active').length})
            </TabsTrigger>
            <TabsTrigger 
              value="redeemed"
              className="rounded-xl font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              Redeemed ({getVouchersByStatus('redeemed').length})
            </TabsTrigger>
            <TabsTrigger 
              value="expired"
              className="rounded-xl font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-gray-400 data-[state=active]:to-gray-500 data-[state=active]:text-white"
            >
              Expired ({getVouchersByStatus('expired').length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            {getVouchersByStatus('active').length === 0 ? (
              renderEmptyState('active')
            ) : (
              <div className="space-y-6">
                {getVouchersByStatus('active').map(renderVoucherCard)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="redeemed" className="space-y-6">
            {getVouchersByStatus('redeemed').length === 0 ? (
              renderEmptyState('redeemed')
            ) : (
              <div className="space-y-6">
                {getVouchersByStatus('redeemed').map(renderVoucherCard)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="expired" className="space-y-6">
            {getVouchersByStatus('expired').length === 0 ? (
              renderEmptyState('expired')
            ) : (
              <div className="space-y-6">
                {getVouchersByStatus('expired').map(renderVoucherCard)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Rewards;