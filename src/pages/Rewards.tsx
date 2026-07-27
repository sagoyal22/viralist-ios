
import SwipeToRedeem from '@/components/SwipeToRedeem';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { formatRewardDisplay } from '@/utils/rewardDisplay';
import { 
  CheckCircle, 
  MapPin, 
  Copy, 
  Store,
  CalendarIcon,
  Gift,
  User,
  ChevronDown,
  ChevronUp,
  Check,
  Clock,
  Infinity,
  AlertCircle
} from 'lucide-react';
import { format, isPast } from 'date-fns';
import { cn } from '@/lib/utils';
import { trackOnce, endTimingOnce } from '@/lib/analytics';
import MobileBottomNavigation from '@/components/MobileBottomNavigation';

interface Voucher {
  id: string;
  code: string;
  status: 'active' | 'redeemed' | 'expired';
  approved_at: string;
  redeemed_at?: string;
  expires_at?: string | null;
  reward_first_viewed_at?: string | null;
  task_id: string;
  business_id: string;
  business_name_snapshot?: string;
  business_city_snapshot?: string;
  task_title_snapshot?: string;
  submission?: {
    id: string;
    submitted_at: string;
  } | null;
  task: {
    id: string;
    title: string;
    reward: number;
    reward_description: string;
    redemption_method?: 'code' | 'swipe';
    business: {
      id: string;
      business_name: string;
      location: string;
      logo_url?: string;
    };
  } | null;
  is_pool_code?: boolean;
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
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(new Set());
  const [pendingAckVoucher, setPendingAckVoucher] = useState<Voucher | null>(null);
  const [ackChecked, setAckChecked] = useState(false);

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
          expires_at,
          reward_first_viewed_at,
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
          const { data: taskData } = await (supabase as any)
            .from('tasks')
            .select(`
              id,
              title,
              reward,
              reward_description,
              redemption_method,
              business:businesses (
                id,
                business_name,
                location,
                logo_url
              )
            `)
            .eq('id', voucher.task_id)
            .maybeSingle();

          // Determine effective status (expired overrides active)
          let effectiveStatus = voucher.status as 'active' | 'redeemed' | 'expired';
          if (effectiveStatus === 'active' && voucher.expires_at && isPast(new Date(voucher.expires_at))) {
            effectiveStatus = 'expired';
          }

          const { data: submissionData } = await supabase
            .from('task_submissions')
            .select('id, submitted_at')
            .eq('task_id', voucher.task_id)
            .eq('influencer_id', user?.id)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          return {
            ...voucher,
            status: effectiveStatus,
            submission: submissionData || null,
            task: taskData
          } as Voucher;
        })
      );

      // Detect which vouchers came from a code pool (for ban warning display)
      const voucherIds = vouchersWithDetails.map(v => v.id);
      let poolVoucherIds = new Set<string>();
      if (voucherIds.length > 0) {
        const { data: poolRows } = await (supabase as any)
          .from('task_code_pool')
          .select('assigned_voucher_id')
          .in('assigned_voucher_id', voucherIds);
        poolVoucherIds = new Set((poolRows || []).map((r: any) => r.assigned_voucher_id));
      }
      const enriched = vouchersWithDetails.map(v => ({ ...v, is_pool_code: poolVoucherIds.has(v.id) }));

      setVouchers(enriched);
      await Promise.all(vouchersWithDetails
        .filter((voucher) => voucher.status === 'active')
        .map(async (voucher) => {
          trackOnce(`reward_viewed:${voucher.id}`, 'reward_viewed', {
            voucher_id: voucher.id,
            task_id: voucher.task_id,
            business_id: voucher.business_id,
            submission_id: voucher.submission?.id || null,
            source: 'rewards_page',
          });
          endTimingOnce(
            `time_post_submitted_to_reward_viewed:${voucher.submission?.id || voucher.id}`,
            `submission_funnel:${voucher.submission?.id}`,
            'time_post_submitted_to_reward_viewed',
            {
              voucher_id: voucher.id,
              task_id: voucher.task_id,
              business_id: voucher.business_id,
              submission_id: voucher.submission?.id || null,
              source: 'rewards_page',
            },
            voucher.submission?.submitted_at || voucher.approved_at,
          );
          try {
            await supabase.rpc('mark_reward_viewed', { p_task_id: voucher.task_id });
          } catch (e) {
            console.warn('[analytics] mark_reward_viewed from rewards page failed', e);
          }
        }));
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

  const handleSwipeRedeem = async (voucher: Voucher) => {
    const { data, error } = await supabase.rpc('redeem_voucher', {
      p_business_id: voucher.business_id,
      p_code: voucher.code,
      p_redeemed_by: 'CUSTOMER_SWIPE',
    });
    if (error || !(data as any)?.success) {
      toast({
        title: 'Could not redeem',
        description: (data as any)?.message || error?.message || 'Try again.',
        variant: 'destructive',
      });
      throw new Error('redeem failed');
    }
    toast({ title: 'Reward redeemed!', description: 'Enjoy — this code has been marked as used.' });
    setVouchers(prev => prev.map(v =>
      v.id === voucher.id
        ? { ...v, status: 'redeemed', redeemed_at: new Date().toISOString() }
        : v
    ));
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

  const getStatusBadge = (voucher: Voucher, mobile = false) => {
    const sizeClasses = mobile ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1';
    switch (voucher.status) {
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
      case 'expired':
        return (
          <Badge className={`bg-red-100 text-red-700 hover:bg-red-100 ${sizeClasses}`}>
            <AlertCircle className="w-3 h-3 mr-1" />
            Expired
          </Badge>
        );
      default:
        return <Badge variant="secondary">{voucher.status}</Badge>;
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
    const isExpired = voucher.status === 'expired';
    const isRedeemed = voucher.status === 'redeemed';

    return (
      <Card 
        key={voucher.id} 
        className={cn(
          "rounded-2xl border shadow-sm overflow-hidden hover:shadow-md transition-shadow animate-fade-in",
          isExpired ? "border-red-200/60 opacity-80" : "border-black/6"
        )}
      >
        {/* Card Header */}
        <CardHeader className={cn(
          "border-b p-3 sm:pb-4 sm:p-6",
          isExpired
            ? "bg-gradient-to-r from-red-50 via-gray-50 to-gray-50 border-red-100"
            : "bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 border-black/6"
        )}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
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
            
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className="md:hidden">{getStatusBadge(voucher, true)}</span>
              <span className="hidden md:block">{getStatusBadge(voucher)}</span>
              {voucher.status === 'active' && voucher.expires_at && (
                <div className="flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 rounded-full px-2 py-0.5 whitespace-nowrap">
                  <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                  Expires {format(new Date(voucher.expires_at), 'MMM d, yyyy')}
                </div>
              )}
              {voucher.status === 'active' && !voucher.expires_at && (
                <div className="flex items-center gap-1 text-[10px] sm:text-xs text-black/35 whitespace-nowrap">
                  <Infinity className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                  No expiry
                </div>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-3 sm:p-6">
          <button
            onClick={() => toggleExpanded(voucher.id)}
            className="flex items-center justify-between w-full text-left mb-2 md:hidden min-h-[44px]"
          >
            <span className="text-xs text-black/50 font-medium">
              {isExpanded ? 'Hide details' : 'Details'}
            </span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-black/40" /> : <ChevronDown className="w-3.5 h-3.5 text-black/40" />}
          </button>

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
                <CalendarIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" />
                <span>
                  {isRedeemed && voucher.redeemed_at 
                    ? `Redeemed ${format(new Date(voucher.redeemed_at), 'MMM d, yyyy')}`
                    : `Issued ${format(new Date(voucher.approved_at), 'MMM d, yyyy')}`
                  }
                </span>
              </div>
            </div>

            {/* Expiry info */}
            {voucher.expires_at && (
              <div className={cn(
                "flex items-center gap-1 mt-1.5 text-[11px] sm:text-xs font-medium",
                isExpired ? "text-red-600" : "text-orange-600"
              )}>
                <Clock className="w-3 h-3" />
                {isExpired
                  ? `Expired on ${format(new Date(voucher.expires_at), 'MMM d, yyyy')}`
                  : `Expires on ${format(new Date(voucher.expires_at), 'MMM d, yyyy')}`
                }
              </div>
            )}
          </div>

          {(() => {
            const isSwipe = voucher.task?.redemption_method === 'swipe';
            // For swipe-redeem tasks, hide the code entirely while active — the code
            // only lives server-side and never becomes visible to the customer.
            if (isSwipe && voucher.status === 'active') {
              const acknowledged = acknowledgedIds.has(voucher.id);
              return (
                <div className="rounded-xl p-3 sm:p-4 mb-2 sm:mb-4 bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 space-y-3">
                  {!acknowledged ? (
                    <>
                      <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[11px] sm:text-xs text-red-800 leading-relaxed">
                        <p className="font-semibold mb-1 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5" /> Important — read before redeeming
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5">
                          <li>Swiping is a <strong>one-time action</strong> and <strong>cannot be undone</strong>.</li>
                          <li>Only swipe <strong>in front of the cashier</strong> so they can verify your reward.</li>
                          <li>Once swiped, this reward is permanently marked as used.</li>
                        </ul>
                      </div>
                      <Button
                        onClick={() => {
                          setPendingAckVoucher(voucher);
                          setAckChecked(false);
                        }}
                        className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 text-white font-semibold rounded-full h-11"
                      >
                        I'm ready to redeem
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="text-[11px] sm:text-xs font-medium text-[#111318] text-center">
                        Swipe in front of staff to redeem your reward
                      </p>
                      <SwipeToRedeem
                        label="Swipe to redeem"
                        confirmedLabel="Redeemed!"
                        onConfirm={() => handleSwipeRedeem(voucher)}
                      />
                      <p className="text-[10px] sm:text-xs text-center text-black/50">
                        Once swiped, this reward is permanently marked as used.
                      </p>
                    </>
                  )}
                </div>
              );
            }
            return (
              <>
                {/* Voucher Code Display */}
                <div className={cn(
                  "rounded-xl p-2.5 sm:p-4 mb-2 sm:mb-4",
                  isExpired
                    ? "bg-gray-100"
                    : "bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50"
                )}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] sm:text-xs font-medium text-[#111318]">VOUCHER CODE</span>
                    {!isExpired && !isRedeemed && (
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
                    )}
                  </div>
                  <div className={cn(
                    "text-xl sm:text-2xl font-mono font-bold text-center py-1 sm:py-2 rounded-lg",
                    isExpired ? "bg-white/60 text-gray-400 line-through" : "bg-white"
                  )}>
                    {isSwipe && isRedeemed ? '••••••' : voucher.code}
                  </div>
                </div>

                {voucher.status === 'active' && (
                  <div className="text-center">
                    <p className="text-[11px] text-black/40 md:hidden">Show this code in-store to redeem</p>
                    <p className="text-sm text-[#111318] mb-2 hidden md:block">
                      Show this code at the business to redeem your reward
                    </p>
                  </div>
                )}
              </>
            );
          })()}



          {voucher.is_pool_code && voucher.status === 'active' && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-2.5 mt-2">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-[11px] sm:text-xs text-red-900 leading-snug text-left">
                <span className="font-semibold">This code is uniquely tied to you.</span> If the business reports it was shared or used by anyone else, you and your social media accounts will be permanently banned from Viralist.
              </p>
            </div>
          )}

          {isExpired && (
            <div className="text-center text-red-600">
              <div className="flex items-center justify-center">
                <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
                <span className="text-xs sm:text-sm font-medium">This code has expired</span>
              </div>
            </div>
          )}

          {isRedeemed && (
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
    const emptyStates: Record<string, { icon: React.ReactNode; title: string; description: string; buttonText: string; buttonAction: () => void }> = {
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
      },
      expired: {
        icon: <Clock className="w-10 h-10 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-red-400" />,
        title: "No Expired Vouchers",
        description: "Vouchers that have passed their expiry date will appear here.",
        buttonText: "View Active Vouchers",
        buttonAction: () => setActiveTab('active')
      }
    };

    const state = emptyStates[status];
    if (!state) return null;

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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 pb-28 sm:pb-0 overflow-x-hidden">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-4 sm:mb-8">
          <div className="flex items-center justify-between mb-1 sm:mb-2">
            <h1 className="text-xl sm:text-4xl font-bricolage font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">
              My Rewards
            </h1>
            <Button
              onClick={() => navigate('/profile')}
              variant="outline"
              size="sm"
              className="border-purple-200 hover:bg-white/50 text-purple-700 text-sm hidden md:flex"
            >
              <User className="w-3.5 h-3.5 mr-1" />
              Profile
            </Button>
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
          <TabsList className="grid w-full grid-cols-3 mb-4 sm:mb-8 bg-white/50 backdrop-blur-sm rounded-xl sm:rounded-2xl p-0.5 sm:p-1 sticky top-0 z-10 md:static">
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
            <TabsTrigger
              value="expired"
              className="rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm py-1.5 sm:py-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-400 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=inactive]:text-black/40"
            >
              Expired ({getVouchersByStatus('expired').length})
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

          <TabsContent value="expired" className="space-y-3 sm:space-y-6">
            {getVouchersByStatus('expired').length === 0 ? (
              renderEmptyState('expired')
            ) : (
              <div className="space-y-3 sm:space-y-6">
                {getVouchersByStatus('expired').map(renderVoucherCard)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog
        open={!!pendingAckVoucher}
        onOpenChange={(open) => {
          if (!open) {
            setPendingAckVoucher(null);
            setAckChecked(false);
          }
        }}
      >
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-sm sm:max-w-md rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
          <div className="bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 px-5 pt-6 pb-5 text-white">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <AlertDialogHeader className="space-y-1 text-left">
              <AlertDialogTitle className="text-white text-xl font-bold leading-tight">
                Redeem at the cashier
              </AlertDialogTitle>
              <AlertDialogDescription className="text-white/90 text-sm">
                Confirm you're ready — this can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
          </div>

          <div className="px-5 py-4 space-y-3 bg-background">
            <div className="space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">1</div>
                <p className="text-sm text-foreground leading-snug">You are <strong>in front of the cashier</strong> right now.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">2</div>
                <p className="text-sm text-foreground leading-snug">Swiping is a <strong>one-time action</strong> that cannot be undone.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">3</div>
                <p className="text-sm text-foreground leading-snug">Once swiped, the reward is <strong>permanently used</strong>.</p>
              </div>
            </div>

            <label className="flex items-start gap-2.5 rounded-2xl border-2 border-border p-3 cursor-pointer active:scale-[0.98] transition-transform">
              <Checkbox
                checked={ackChecked}
                onCheckedChange={(v) => setAckChecked(v === true)}
                className="mt-0.5"
              />
              <span className="text-sm text-foreground leading-snug">
                I understand and I'm redeeming in front of the cashier now.
              </span>
            </label>
          </div>

          <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row px-5 pb-5 pt-0 bg-background">
            <AlertDialogCancel className="mt-0 rounded-full h-11 w-full sm:w-auto">Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={!ackChecked}
              onClick={() => {
                if (pendingAckVoucher) {
                  setAcknowledgedIds((prev) => new Set(prev).add(pendingAckVoucher.id));
                }
                setPendingAckVoucher(null);
                setAckChecked(false);
              }}
              className="w-full sm:w-auto rounded-full h-11 font-semibold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 hover:opacity-90 disabled:opacity-50"
            >
              Continue to swipe
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      <MobileBottomNavigation />
      </AlertDialog>
    </div>
  );
};

export default Rewards;
