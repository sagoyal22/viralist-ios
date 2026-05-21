import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Gift, CheckCircle, XCircle, AlertCircle, Clock, User, LogOut, Search } from 'lucide-react';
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

const StaffRedeem = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [staffRecord, setStaffRecord] = useState<any>(null);
  const [businessName, setBusinessName] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [staffName, setStaffName] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [recentRedemptions, setRecentRedemptions] = useState<RedemptionRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    fetchStaffData();
  }, [user]);

  const fetchStaffData = async () => {
    try {
      const { data, error } = await supabase
        .from('business_staff')
        .select('*, businesses(id, business_name, logo_url)')
        .eq('user_id', user!.id)
        .eq('status', 'active')
        .single();

      if (error || !data) {
        toast({ title: "Access Denied", description: "You don't have staff access.", variant: "destructive" });
        navigate('/auth');
        return;
      }

      setStaffRecord(data);
      setStaffName(data.name);
      const biz = (data as any).businesses;
      setBusinessName(biz?.business_name || 'Unknown');
      setBusinessId(biz?.id || data.business_id);
      fetchRedemptions(biz?.id || data.business_id);
    } catch (err) {
      console.error('Error:', err);
      navigate('/auth');
    } finally {
      setLoading(false);
    }
  };

  const fetchRedemptions = async (bizId: string) => {
    const { data } = await supabase
      .from('voucher_redemptions')
      .select('*, vouchers(task_title_snapshot, task_id, influencer_id)')
      .eq('business_id', bizId)
      .order('created_at', { ascending: false })
      .limit(50);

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

    // Fetch influencer info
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
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setRedeeming(true);
    setResult(null);

    try {
      const response = await supabase.functions.invoke('redeem-voucher', {
        body: {
          businessId,
          code: code.trim().toUpperCase(),
          staff: staffName || null,
        },
      });

      if (response.error) throw response.error;
      const res = response.data;
      setResult(res);

      if (res.success) {
        const normalizedCode = code.trim().toUpperCase();
        track('reward_redeemed', {
          business_id: businessId,
          code: normalizedCode,
          staff: staffName || null,
          redeemed_at: res.redeemed_at || null,
          source: 'staff_redeem',
        });
        const secs = toFiniteSeconds(res.time_to_redeem_seconds);
        if (secs !== null) {
          track('time_reward_viewed_to_redeemed', {
            business_id: businessId,
            code: normalizedCode,
            voucher_id: res.voucher_id || null,
            reward_first_viewed_at: res.reward_first_viewed_at || null,
            redeemed_at: res.redeemed_at || null,
            duration_seconds: secs,
            duration_ms: secs * 1000,
            source: 'staff_redeem',
          });
        } else {
          console.warn('[analytics] time_reward_viewed_to_redeemed skipped: missing numeric time_to_redeem_seconds', res);
        }
        setCode('');
        fetchRedemptions(businessId);
        toast({ title: "Voucher Redeemed! 🎉", description: res.message });
      } else {
        track('reward_redemption_failed', {
          business_id: businessId,
          code: code.trim().toUpperCase(),
          staff: staffName || null,
          outcome: res?.outcome || 'unknown',
          reason: res?.message || null,
          source: 'staff_redeem',
        });
        toast({ title: "Redemption Failed", description: res.message, variant: "destructive" });
      }
    } catch (error: any) {
      console.error('Redeem error:', error);
      track('reward_redemption_failed', {
        business_id: businessId,
        code: code.trim().toUpperCase(),
        staff: staffName || null,
        outcome: 'exception',
        reason: error?.message || 'unknown',
        source: 'staff_redeem',
      });
      setResult({ success: false, message: 'An error occurred.' });
      toast({ title: "Error", description: "An error occurred.", variant: "destructive" });
    } finally {
      setRedeeming(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'success':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Success</Badge>;
      case 'already_redeemed':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" />Already Used</Badge>;
      case 'wrong_business':
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100"><AlertCircle className="w-3 h-3 mr-1" />Wrong Business</Badge>;
      case 'invalid':
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100"><AlertCircle className="w-3 h-3 mr-1" />Invalid</Badge>;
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

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-2 border-pink-500 border-t-transparent" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="max-w-[800px] mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{businessName}</h1>
            <p className="text-gray-500">Staff: {staffName}</p>
          </div>
          <Button variant="outline" onClick={handleSignOut} className="rounded-full">
            <LogOut className="w-4 h-4 mr-2" />Sign Out
          </Button>
        </div>

        {/* Redemption Card */}
        <Card className="rounded-2xl border border-white/20 bg-white/80 backdrop-blur-sm shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white rounded-t-2xl">
            <div className="flex items-center gap-3">
              <Gift className="w-6 h-6" />
              <div>
                <CardTitle className="text-white font-bold text-xl">Redeem Rewards</CardTitle>
                <p className="text-purple-100 text-sm mt-1">Enter a voucher code to validate and record redemption.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 p-6">
            <form onSubmit={handleRedeem} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-gray-700 font-medium">Voucher Code</Label>
                <Input
                  id="code"
                  placeholder="VRL-XXXXXX"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                  className="font-mono text-lg h-12 border-2 border-purple-200 focus:border-purple-500 rounded-xl"
                  maxLength={20}
                />
              </div>
              <Button
                type="submit"
                disabled={redeeming || !code.trim()}
                className="w-full h-14 rounded-2xl font-bold text-lg bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:opacity-90 text-white transition-all hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:hover:scale-100"
              >
                {redeeming ? 'Processing...' : 'Redeem Voucher'}
              </Button>
            </form>

            {result && (
              <div className={`p-4 rounded-2xl border-2 ${result.success ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                <div className="flex items-center gap-2">
                  {result.success ? <CheckCircle className="w-6 h-6 text-green-600" /> : <XCircle className="w-6 h-6 text-red-600" />}
                  <div>
                    <span className="font-bold text-lg">{result.success ? 'Success! 🎉' : 'Failed'}</span>
                    <p className="text-sm mt-1">{result.message}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Redemptions */}
        {recentRedemptions.length > 0 && (
          <Card className="rounded-2xl border border-white/20 bg-white/80 backdrop-blur-sm shadow-lg mt-8">
            <CardHeader>
              <CardTitle className="text-gray-800 font-bold flex items-center gap-2">
                <Clock className="w-5 h-5" />Recent Redemptions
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
                  filteredRedemptions.map((r) => (
                    <div key={r.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200">
                      <div>
                        <span className="font-mono text-sm font-bold text-gray-800">{r.code}</span>
                        {r.task_title && (
                          <p className="text-xs text-gray-600 mt-1 font-medium">{r.task_title}</p>
                        )}
                        {r.reward_description && (
                          <p className="text-xs text-purple-600 mt-0.5">🎁 {r.reward_description}</p>
                        )}
                        {r.influencer_name && (
                          <p className="text-xs text-gray-700 mt-1 font-medium">👤 {r.influencer_name}</p>
                        )}
                        {(r.instagram_handle || r.tiktok_handle) && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            {r.instagram_handle && <span>Instagram: @{r.instagram_handle}</span>}
                            {r.instagram_handle && r.tiktok_handle && <span> · </span>}
                            {r.tiktok_handle && <span>TikTok: @{r.tiktok_handle}</span>}
                          </p>
                        )}
                        {r.redeemed_by && (
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                            <User className="w-3 h-3" />by {r.redeemed_by}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {getOutcomeBadge(r.outcome)}
                        <span className="text-xs text-gray-500">{new Date(r.created_at).toLocaleString()}</span>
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

export default StaffRedeem;
