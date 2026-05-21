import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertCircle, Gift, Clock, User, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import BusinessHeader from '@/components/BusinessHeader';
import { track } from '@/lib/analytics';

interface RedemptionRecord {
  id: string;
  code: string;
  outcome: string;
  redeemed_by: string | null;
  created_at: string;
  task_title: string | null;
  reward_description: string | null;
  influencer_name: string | null;
  instagram_handle: string | null;
  tiktok_handle: string | null;
}

const toFiniteSeconds = (value: unknown): number | null => {
  const seconds = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
};

const RedeemRewards = () => {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [business, setBusiness] = useState<any>(null);
  const [code, setCode] = useState('');
  const [staff, setStaff] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [recentRedemptions, setRecentRedemptions] = useState<RedemptionRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    fetchBusiness();
    fetchRecentRedemptions();
  }, [user, businessId]);

  const fetchBusiness = async () => {
    try {
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', businessId)
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      setBusiness(data);
    } catch (error) {
      console.error('Error fetching business:', error);
      navigate('/businesses');
    }
  };

  const fetchRecentRedemptions = async () => {
    try {
      const { data, error } = await supabase
        .from('voucher_redemptions')
        .select('*, vouchers(task_title_snapshot, task_id, influencer_id)')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Gather unique task IDs to fetch reward descriptions
      const taskIds = [...new Set((data || []).map((r: any) => r.vouchers?.task_id).filter(Boolean))];
      let taskRewards: Record<string, string> = {};
      if (taskIds.length > 0) {
        const { data: tasks } = await supabase
          .from('tasks')
          .select('id, reward_description')
          .in('id', taskIds);
        taskRewards = (tasks || []).reduce((acc: Record<string, string>, t: any) => {
          acc[t.id] = t.reward_description;
          return acc;
        }, {});
      }

      // Gather unique influencer IDs to fetch influencer info
      const influencerIds = [...new Set((data || []).map((r: any) => r.vouchers?.influencer_id).filter(Boolean))];
      let influencerMap: Record<string, { full_name: string | null; instagram_handle: string | null; tiktok_handle: string | null }> = {};
      if (influencerIds.length > 0) {
        const { data: influencers } = await supabase
          .from('influencers')
          .select('user_id, full_name, instagram_handle, tiktok_handle')
          .in('user_id', influencerIds);
        (influencers || []).forEach((inf: any) => {
          influencerMap[inf.user_id] = { full_name: inf.full_name, instagram_handle: inf.instagram_handle, tiktok_handle: inf.tiktok_handle };
        });
      }

      const mapped: RedemptionRecord[] = (data || []).map((r: any) => {
        const inf = r.vouchers?.influencer_id ? influencerMap[r.vouchers.influencer_id] : null;
        return {
          id: r.id,
          code: r.code,
          outcome: r.outcome,
          redeemed_by: r.redeemed_by,
          created_at: r.created_at,
          task_title: r.vouchers?.task_title_snapshot || null,
          reward_description: r.vouchers?.task_id ? (taskRewards[r.vouchers.task_id] || null) : null,
          influencer_name: inf?.full_name || null,
          instagram_handle: inf?.instagram_handle || null,
          tiktok_handle: inf?.tiktok_handle || null,
        };
      });
      setRecentRedemptions(mapped);
    } catch (error) {
      console.error('Error fetching redemptions:', error);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toast({
        title: "Code Required",
        description: "Please enter a voucher code.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await supabase.functions.invoke('redeem-voucher', {
        body: {
          businessId,
          code: code.trim().toUpperCase(),
          staff: staff.trim() || null
        }
      });

      if (response.error) throw response.error;

      const result = response.data;
      setResult(result);

      if (result.success) {
        try {
          const { track } = await import('@/lib/analytics');
          const normalizedCode = code.trim().toUpperCase();
          track('reward_redeemed', {
            business_id: businessId,
            code: normalizedCode,
            staff: staff.trim() || null,
            redeemed_at: result.redeemed_at || null,
          });
          // Server-derived cross-device timing: redeem_voucher returns the
          // elapsed seconds between the first reward view (any device) and now.
          const secs: number | null =
            typeof result.time_to_redeem_seconds === 'number'
              ? result.time_to_redeem_seconds
              : null;
          if (secs !== null && Number.isFinite(secs) && secs >= 0) {
            track('time_reward_viewed_to_redeemed', {
              business_id: businessId,
              code: normalizedCode,
              voucher_id: result.voucher_id || null,
              reward_first_viewed_at: result.reward_first_viewed_at || null,
              redeemed_at: result.redeemed_at || null,
              duration_seconds: secs,
              duration_ms: secs * 1000,
            });
          }
        } catch {}
        setCode('');
        setStaff('');
        fetchRecentRedemptions();
        
        setTimeout(() => {
          toast({
            title: "Voucher Redeemed Successfully! 🎉",
            description: result.message,
          });
        }, 500);
      } else {
        try {
          const { track } = await import('@/lib/analytics');
          track('reward_redemption_failed', {
            business_id: businessId,
            code: code.trim().toUpperCase(),
            staff: staff.trim() || null,
            outcome: result?.outcome || 'unknown',
            reason: result?.message || null,
          });
        } catch {}
        toast({
          title: "Redemption Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Error redeeming voucher:', error);
      try {
        const { track } = await import('@/lib/analytics');
        track('reward_redemption_failed', {
          business_id: businessId,
          code: code.trim().toUpperCase(),
          staff: staff.trim() || null,
          outcome: 'exception',
          reason: error?.message || 'unknown',
        });
      } catch {}
      setResult({
        success: false,
        message: 'An error occurred while processing the voucher.'
      });
      toast({
        title: "Error",
        description: "An error occurred while processing the voucher.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getOutcomeIcon = (outcome: string) => {
    switch (outcome) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'already_redeemed':
      case 'void':
      case 'wrong_business':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'expired':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'success':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 px-3 py-1"><CheckCircle className="w-3 h-3 mr-1" />Success</Badge>;
      case 'already_redeemed':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100 px-3 py-1"><XCircle className="w-3 h-3 mr-1" />Already Used</Badge>;
      case 'wrong_business':
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 px-3 py-1"><AlertCircle className="w-3 h-3 mr-1" />Wrong Business</Badge>;
      case 'void':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100 px-3 py-1"><XCircle className="w-3 h-3 mr-1" />Voided</Badge>;
      case 'expired':
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 px-3 py-1"><Clock className="w-3 h-3 mr-1" />Expired</Badge>;
      case 'invalid':
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 px-3 py-1"><AlertCircle className="w-3 h-3 mr-1" />Invalid</Badge>;
      default:
        return <Badge variant="secondary">{outcome}</Badge>;
    }
  };

  const filteredRedemptions = recentRedemptions.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.code.toLowerCase().includes(q) ||
      (r.redeemed_by && r.redeemed_by.toLowerCase().includes(q)) ||
      (r.task_title && r.task_title.toLowerCase().includes(q)) ||
      (r.reward_description && r.reward_description.toLowerCase().includes(q)) ||
      (r.influencer_name && r.influencer_name.toLowerCase().includes(q)) ||
      (r.instagram_handle && r.instagram_handle.toLowerCase().includes(q)) ||
      (r.tiktok_handle && r.tiktok_handle.toLowerCase().includes(q)) ||
      r.outcome.toLowerCase().includes(q)
    );
  });

  if (!business) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="max-w-[800px] mx-auto px-6 py-10">
          <div className="animate-pulse">
            <div className="h-8 bg-white/50 rounded-2xl w-1/3 mb-4"></div>
            <div className="h-4 bg-white/50 rounded-xl w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="max-w-[800px] mx-auto px-6 py-10">
        <BusinessHeader 
          business={business} 
          onBack={() => navigate(`/business/${businessId}/dashboard`)} 
        />
        
        {/* Main Redemption Card */}
        <Card className="rounded-2xl border border-white/20 bg-white/80 backdrop-blur-sm shadow-lg animate-fade-in">
          <CardHeader className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white rounded-t-2xl">
            <div className="flex items-center gap-3">
              <Gift className="w-6 h-6" />
              <div>
                <CardTitle className="text-white font-bold text-xl">Redeem Rewards</CardTitle>
                <p className="text-purple-100 text-sm mt-1">
                  Enter a voucher code to validate and record redemption.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 p-6">
            <form onSubmit={handleRedeem} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-gray-700 font-medium">Voucher Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="VRL-XXXXXX"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                  className="font-mono text-lg h-12 border-2 border-purple-200 focus:border-purple-500 rounded-xl"
                  maxLength={20}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="staff" className="text-gray-700 font-medium">Staff Name/Initials (Optional)</Label>
                <Input
                  id="staff"
                  type="text"
                  placeholder="Enter your name or initials"
                  value={staff}
                  onChange={(e) => setStaff(e.target.value)}
                  className="h-12 border-2 border-purple-200 focus:border-purple-500 rounded-xl"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || !code.trim()}
                className="w-full h-14 rounded-2xl font-bold text-lg bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 text-white transition-all hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Processing...
                  </div>
                ) : (
                  'Redeem Voucher'
                )}
              </Button>
            </form>

            {/* Result Display */}
            {result && (
              <div 
                className={`p-4 rounded-2xl border-2 ${
                  result.success 
                    ? 'bg-green-50 border-green-200 text-green-800' 
                    : 'bg-red-50 border-red-200 text-red-800'
                } animate-scale-in`}
                role="alert"
                aria-live="polite"
              >
                <div className="flex items-center gap-3">
                  {result.success ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <div>
                        <span className="font-bold text-lg">Success! 🎉</span>
                        <p className="text-sm mt-1">{result.message}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <XCircle className="w-6 h-6 text-red-600" />
                      <div>
                        <span className="font-bold text-lg">Failed</span>
                        <p className="text-sm mt-1">{result.message}</p>
                      </div>
                    </div>
                  )}
                </div>
                {result.redeemed_at && (
                  <p className="text-sm mt-2 opacity-80">
                    Redeemed at: {new Date(result.redeemed_at).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Redemptions */}
        {recentRedemptions.length > 0 && (
          <Card className="rounded-2xl border border-white/20 bg-white/80 backdrop-blur-sm shadow-lg mt-8">
            <CardHeader>
              <CardTitle className="text-gray-800 font-bold flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Recent Redemptions
              </CardTitle>
              <div className="relative mt-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by code, task, reward, or staff..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl border-gray-200"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredRedemptions.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No redemptions match your search.</p>
                ) : (
                  filteredRedemptions.map((redemption) => (
                    <div
                      key={redemption.id}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        {getOutcomeIcon(redemption.outcome)}
                        <div>
                          <div className="font-mono text-sm font-bold text-gray-800">
                            {redemption.code}
                          </div>
                          {redemption.task_title && (
                            <p className="text-xs text-gray-600 mt-1 font-medium">{redemption.task_title}</p>
                          )}
                          {redemption.reward_description && (
                            <p className="text-xs text-purple-600 mt-0.5">🎁 {redemption.reward_description}</p>
                          )}
                          {redemption.influencer_name && (
                            <p className="text-xs text-gray-700 mt-1 font-medium">👤 {redemption.influencer_name}</p>
                          )}
                          {(redemption.instagram_handle || redemption.tiktok_handle) && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              {redemption.instagram_handle && <span>Instagram: @{redemption.instagram_handle}</span>}
                              {redemption.instagram_handle && redemption.tiktok_handle && <span> · </span>}
                              {redemption.tiktok_handle && <span>TikTok: @{redemption.tiktok_handle}</span>}
                            </p>
                          )}
                          {redemption.redeemed_by && (
                            <div className="flex items-center text-xs text-gray-500 mt-1">
                              <User className="w-3 h-3 mr-1" />
                              by {redemption.redeemed_by}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {getOutcomeBadge(redemption.outcome)}
                        <div className="text-xs text-gray-500">
                          {new Date(redemption.created_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default RedeemRewards;
