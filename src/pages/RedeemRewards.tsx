import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Gift, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import BusinessHeader from '@/components/BusinessHeader';

interface RedemptionRecord {
  id: string;
  code: string;
  outcome: string;
  redeemed_by: string | null;
  created_at: string;
}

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
        .select('*')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setRecentRedemptions(data || []);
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
        setCode('');
        setStaff('');
        fetchRecentRedemptions(); // Refresh the list
        toast({
          title: "Voucher Redeemed",
          description: result.message,
        });
      } else {
        toast({
          title: "Redemption Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error redeeming voucher:', error);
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
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'already_redeemed':
      case 'expired':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'success':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Success</Badge>;
      case 'already_redeemed':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Already Used</Badge>;
      case 'wrong_business':
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">Wrong Business</Badge>;
      case 'expired':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Expired</Badge>;
      case 'invalid':
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">Invalid</Badge>;
      default:
        return <Badge variant="secondary">{outcome}</Badge>;
    }
  };

  if (!business) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[800px] mx-auto px-6 py-10">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[800px] mx-auto px-6 py-10">
        <BusinessHeader 
          business={business} 
          onBack={() => navigate(`/business/${businessId}/dashboard`)} 
        />
        
        <Card className="rounded-2xl border border-black/10 bg-white shadow-md">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Gift className="w-6 h-6 text-primary" />
              <div>
                <CardTitle className="text-black font-bold">Redeem Rewards</CardTitle>
                <p className="text-muted-foreground text-sm mt-1">
                  Enter a voucher code to validate and record redemption.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleRedeem} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Voucher Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="VRL-XXXXXX"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                  className="font-mono"
                  maxLength={20}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="staff">Staff Name/Initials (Optional)</Label>
                <Input
                  id="staff"
                  type="text"
                  placeholder="Enter your name or initials"
                  value={staff}
                  onChange={(e) => setStaff(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                disabled={loading || !code.trim()}
                className="w-full rounded-full font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white px-8 py-4 transition-all hover:scale-105 hover:shadow-lg"
              >
                {loading ? 'Processing...' : 'Redeem'}
              </Button>
            </form>

            {result && (
              <div 
                className={`p-4 rounded-lg border ${
                  result.success 
                    ? 'bg-green-50 border-green-200 text-green-800' 
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
                role="alert"
                aria-live="polite"
              >
                <div className="flex items-center gap-2">
                  {result.success ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <XCircle className="w-5 h-5" />
                  )}
                  <span className="font-medium">{result.message}</span>
                </div>
                {result.redeemed_at && (
                  <p className="text-sm mt-1 opacity-80">
                    Redeemed at: {new Date(result.redeemed_at).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {recentRedemptions.length > 0 && (
          <Card className="rounded-2xl border border-black/10 bg-white shadow-md mt-8">
            <CardHeader>
              <CardTitle className="text-black font-bold">Recent Redemptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentRedemptions.map((redemption) => (
                  <div
                    key={redemption.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getOutcomeIcon(redemption.outcome)}
                      <div>
                        <div className="font-mono text-sm font-medium">
                          {redemption.code}
                        </div>
                        {redemption.redeemed_by && (
                          <div className="text-xs text-muted-foreground">
                            by {redemption.redeemed_by}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getOutcomeBadge(redemption.outcome)}
                      <div className="text-xs text-muted-foreground">
                        {new Date(redemption.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default RedeemRewards;