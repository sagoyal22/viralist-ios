
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { ArrowLeft, CalendarIcon, Infinity, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { cn } from '@/lib/utils';

interface Voucher {
  id: string;
  code: string;
  status: string;
  approved_at: string;
  redeemed_at?: string | null;
  expires_at?: string | null;
  influencer_id: string;
  task_title_snapshot?: string | null;
  influencer?: {
    full_name?: string | null;
    instagram_handle?: string | null;
  } | null;
}

const BusinessVoucherManagement = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [localExpiry, setLocalExpiry] = useState<Record<string, { indefinite: boolean; date: Date | undefined }>>({});

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    fetchVouchers();
  }, [businessId, user, navigate]);

  const fetchVouchers = async () => {
    try {
      const { data, error } = await supabase
        .from('vouchers')
        .select(`
          id, code, status, approved_at, redeemed_at, expires_at, influencer_id, task_title_snapshot
        `)
        .eq('business_id', businessId)
        .order('approved_at', { ascending: false });

      if (error) throw error;

      // Fetch influencer info separately
      const influencerIds = [...new Set((data || []).map(v => v.influencer_id))];
      const { data: influencerData } = await supabase
        .from('influencers')
        .select('user_id, full_name, instagram_handle')
        .in('user_id', influencerIds);

      const influencerMap = Object.fromEntries(
        (influencerData || []).map(i => [i.user_id, i])
      );

      const enriched: Voucher[] = (data || []).map(v => ({
        ...v,
        influencer: influencerMap[v.influencer_id] || null,
      }));

      setVouchers(enriched);

      // Initialize local expiry state
      const init: Record<string, { indefinite: boolean; date: Date | undefined }> = {};
      enriched.forEach(v => {
        init[v.id] = {
          indefinite: !v.expires_at,
          date: v.expires_at ? new Date(v.expires_at) : undefined,
        };
      });
      setLocalExpiry(init);
    } catch (err: any) {
      toast({ title: 'Error', description: 'Failed to load vouchers', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveExpiry = async (voucherId: string) => {
    const exp = localExpiry[voucherId];
    if (!exp) return;

    if (!exp.indefinite && !exp.date) {
      toast({ title: 'Select a date', description: 'Please pick an expiration date or set to indefinite.', variant: 'destructive' });
      return;
    }

    setSaving(voucherId);
    try {
      const { error } = await supabase
        .from('vouchers')
        .update({ expires_at: exp.indefinite ? null : exp.date?.toISOString() } as any)
        .eq('id', voucherId);

      if (error) throw error;

      setVouchers(prev =>
        prev.map(v => v.id === voucherId ? { ...v, expires_at: exp.indefinite ? null : exp.date?.toISOString() } : v)
      );

      toast({ title: 'Expiry Updated', description: 'Voucher expiration has been saved.' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(null);
    }
  };

  const getEffectiveStatus = (v: Voucher) => {
    if (v.status === 'redeemed') return 'redeemed';
    if (v.expires_at && isPast(new Date(v.expires_at))) return 'expired';
    return v.status;
  };

  const getStatusBadge = (v: Voucher) => {
    const eff = getEffectiveStatus(v);
    switch (eff) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'redeemed':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100"><CheckCircle className="w-3 h-3 mr-1" />Redeemed</Badge>;
      case 'expired':
        return <Badge className="bg-red-100 text-red-600 hover:bg-red-100"><AlertCircle className="w-3 h-3 mr-1" />Expired</Badge>;
      default:
        return <Badge variant="secondary">{eff}</Badge>;
    }
  };

  if (loading) return <LoadingSpinner />;

  const activeVouchers = vouchers.filter(v => getEffectiveStatus(v) === 'active');
  const otherVouchers = vouchers.filter(v => getEffectiveStatus(v) !== 'active');

  const renderVoucherRow = (v: Voucher) => {
    const exp = localExpiry[v.id] || { indefinite: !v.expires_at, date: v.expires_at ? new Date(v.expires_at) : undefined };
    const effectiveStatus = getEffectiveStatus(v);
    const isEditable = effectiveStatus !== 'redeemed';

    return (
      <div key={v.id} className={cn(
        "rounded-2xl border p-5 space-y-4 transition-all",
        effectiveStatus === 'expired' ? 'border-red-200/60 bg-red-50/30' :
        effectiveStatus === 'redeemed' ? 'border-gray-200 bg-gray-50/50' :
        'border-border bg-card hover:shadow-md'
      )}>
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono font-bold text-base text-foreground">{v.code}</span>
              {getStatusBadge(v)}
            </div>
            <p className="text-sm text-muted-foreground">
              {v.influencer?.full_name || v.influencer?.instagram_handle || 'Unknown influencer'}
              {v.task_title_snapshot && <span className="text-xs text-muted-foreground/70"> · {v.task_title_snapshot}</span>}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Issued {format(new Date(v.approved_at), 'MMM d, yyyy')}
              {v.redeemed_at && ` · Redeemed ${format(new Date(v.redeemed_at), 'MMM d, yyyy')}`}
            </p>
          </div>
        </div>

        {/* Expiry editor */}
        {isEditable && (
          <div className="space-y-3 pt-3 border-t border-border/50">
            <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/20">
              <div className="flex items-center gap-2">
                <Infinity className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Indefinite</span>
              </div>
              <Switch
                checked={exp.indefinite}
                onCheckedChange={(checked) => {
                  setLocalExpiry(prev => ({
                    ...prev,
                    [v.id]: { indefinite: checked, date: checked ? undefined : prev[v.id]?.date }
                  }));
                }}
              />
            </div>

            {!exp.indefinite && (
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Expiration Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn('w-full justify-start text-left font-normal text-sm', !exp.date && 'text-muted-foreground')}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {exp.date ? format(exp.date, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={exp.date}
                      onSelect={(date) => setLocalExpiry(prev => ({ ...prev, [v.id]: { ...prev[v.id], date } }))}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}

            <Button
              size="sm"
              onClick={() => handleSaveExpiry(v.id)}
              disabled={saving === v.id}
              className="w-full rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:brightness-110 text-white font-semibold text-sm"
            >
              {saving === v.id ? 'Saving...' : 'Save Expiry'}
            </Button>
          </div>
        )}

        {effectiveStatus === 'expired' && v.expires_at && (
          <div className="flex items-center gap-1.5 text-xs text-red-600 pt-2 border-t border-red-100">
            <Clock className="w-3.5 h-3.5" />
            Expired on {format(new Date(v.expires_at), 'MMM d, yyyy')}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[900px] mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/business/${businessId}/dashboard`)}
            className="rounded-full border border-border px-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Voucher Management</h1>
            <p className="text-sm text-muted-foreground">Set expiration dates on influencer reward codes</p>
          </div>
        </div>

        {vouchers.length === 0 ? (
          <div className="rounded-2xl border border-border p-12 text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No vouchers yet</h3>
            <p className="text-muted-foreground text-sm">Vouchers will appear here once influencers earn them from approved task submissions.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {activeVouchers.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Active ({activeVouchers.length})
                </h2>
                <div className="space-y-3">
                  {activeVouchers.map(renderVoucherRow)}
                </div>
              </section>
            )}

            {otherVouchers.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Redeemed & Expired ({otherVouchers.length})
                </h2>
                <div className="space-y-3">
                  {otherVouchers.map(renderVoucherRow)}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessVoucherManagement;
