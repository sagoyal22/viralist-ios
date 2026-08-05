import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { buildReferralLink } from '@/lib/referral';
import { Copy, Check, Share2, Users, Sparkles, CheckCircle2 } from 'lucide-react';

interface Referral {
  referred_user_id: string;
  username: string | null;
  full_name: string | null;
  instagram_handle: string | null;
  referred_at: string;
  activated_at: string | null;
}

export const AmbassadorSection = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [ambassador, setAmbassador] = useState<{ code: string; is_active: boolean; clicks: number } | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);

  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('ambassadors')
        .select('code, is_active, clicks')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        setAmbassador(data);
        const [{ data: refs }, { data: prof }] = await Promise.all([
          supabase.rpc('get_my_ambassador_referrals'),
          supabase
            .from('influencers')
            .select('username, full_name')
            .eq('user_id', user.id)
            .maybeSingle(),
        ]);
        setReferrals((refs as Referral[]) || []);
        setDisplayName(prof?.username || prof?.full_name || null);
      }
      setLoading(false);
    };
    load();
  }, [user?.id]);

  if (loading || !ambassador) return null;

  const link = buildReferralLink(ambassador.code, displayName);

  const activated = referrals.filter((r) => r.activated_at).length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: 'Link copied', description: 'Share it anywhere to grow your crew.' });
    } catch {
      toast({ title: 'Could not copy', description: link, variant: 'destructive' });
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Join Viralist', url: link });
        return;
      } catch {}
    }
    copy();
  };

  return (
    <Card className="overflow-hidden border-0 shadow-lg">
      <div className="bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 px-5 py-4 text-primary-foreground">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <h2 className="text-lg font-bold">Ambassador</h2>
          </div>
          <Badge variant="secondary" className="text-xs">
            {ambassador.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </div>
        <p className="text-sm opacity-90 mt-1">Invite creators and track your impact.</p>
      </div>

      <CardContent className="p-5 space-y-5">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Your referral link
          </p>
          <div className="flex gap-2">
            <div className="flex-1 min-w-0 rounded-lg border bg-muted/40 px-3 py-2 text-sm truncate">
              {link}
            </div>
            <Button size="icon" variant="outline" onClick={copy} aria-label="Copy referral link">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
            <Button size="icon" onClick={share} aria-label="Share referral link">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3 text-center">
            <p className="text-xl font-bold">{ambassador.clicks}</p>
            <p className="text-[11px] text-muted-foreground">Clicks</p>
          </div>
          <div className="rounded-lg border p-3 text-center">
            <p className="text-xl font-bold">{referrals.length}</p>
            <p className="text-[11px] text-muted-foreground">Signups</p>
          </div>
          <div className="rounded-lg border p-3 text-center">
            <p className="text-xl font-bold">{activated}</p>
            <p className="text-[11px] text-muted-foreground">Completed a task</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> Referred creators
          </p>
          {referrals.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No signups yet — share your link to get started.
            </p>
          ) : (
            <div className="divide-y rounded-lg border">
              {referrals.map((r) => (
                <div key={r.referred_user_id} className="flex items-center justify-between px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">@{r.username || 'creator'}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {new Date(r.referred_at).toLocaleDateString()}
                    </p>
                  </div>
                  {r.activated_at ? (
                    <Badge className="text-[10px] gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Activated
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px]">
                      No task yet
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AmbassadorSection;
