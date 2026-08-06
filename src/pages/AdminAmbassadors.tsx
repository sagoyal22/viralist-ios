import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { buildReferralLink } from '@/lib/referral';
import { Copy, UserPlus, Loader2, Eye, Trash2 } from 'lucide-react';

interface Ambassador {
  id: string;
  user_id: string;
  code: string;
  is_active: boolean;
  clicks: number;
  created_at: string;
  deactivated_at: string | null;
  full_name: string | null;
  email: string | null;
  username: string | null;
  signups: number;
  activated: number;
}

interface Referral {
  referred_user_id: string;
  username: string | null;
  full_name: string | null;
  email: string | null;
  is_banned: boolean;
  referred_at: string;
  activated_at: string | null;
}

type SortKey = 'clicks' | 'signups' | 'activated' | 'conversion';

const conversion = (a: Ambassador) => (a.clicks > 0 ? (Number(a.signups) / a.clicks) * 100 : 0);

const AdminAmbassadors = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [authorized, setAuthorized] = useState(false);
  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [fetching, setFetching] = useState(true);
  const [email, setEmail] = useState('');
  const [adding, setAdding] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('signups');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selected, setSelected] = useState<Ambassador | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [referralsLoading, setReferralsLoading] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    if (user.email !== 'viralist.llc@gmail.com') {
      navigate('/');
      return;
    }
    setAuthorized(true);
  }, [user, loading, navigate]);

  const load = async () => {
    setFetching(true);
    const { data, error } = await supabase.rpc('admin_list_ambassadors');
    if (error) {
      toast({ title: 'Failed to load ambassadors', description: error.message, variant: 'destructive' });
    } else {
      setAmbassadors((data as Ambassador[]) || []);
    }
    setFetching(false);
  };

  useEffect(() => {
    if (authorized) load();
  }, [authorized]);

  const addAmbassador = async () => {
    if (!email.trim()) return;
    setAdding(true);
    const { data, error } = await supabase.rpc('admin_add_ambassador', { p_email: email.trim() });
    setAdding(false);
    const result = data as { success?: boolean; error?: string; reactivated?: boolean } | null;
    if (error || !result?.success) {
      toast({
        title: 'Could not add ambassador',
        description: error?.message || result?.error || 'Unknown error',
        variant: 'destructive',
      });
      return;
    }
    toast({
      title: result.reactivated ? 'Ambassador reactivated' : 'Ambassador added',
      description: email.trim(),
    });
    setEmail('');
    load();
  };

  const removeAmbassador = async (a: Ambassador) => {
    const label = a.full_name || a.email || a.code;
    if (!window.confirm(`Remove ${label} as an ambassador? Their referral link and all tracked metrics will be permanently erased.`)) return;
    const { data, error } = await supabase.rpc('admin_remove_ambassador', { p_ambassador_id: a.id });
    const result = data as { success?: boolean; error?: string } | null;
    if (error || !result?.success) {
      toast({ title: 'Remove failed', description: error?.message || result?.error || 'Unknown error', variant: 'destructive' });
      return;
    }
    toast({ title: 'Ambassador removed', description: `${label}'s link and metrics were erased.` });
    load();
  };

  const openAmbassador = async (a: Ambassador) => {
    setSelected(a);
    setReferralsLoading(true);
    const { data } = await supabase.rpc('admin_get_ambassador_referrals', { p_ambassador_id: a.id });
    setReferrals((data as Referral[]) || []);
    setReferralsLoading(false);
  };

  const copyLink = async (a: Ambassador) => {
    await navigator.clipboard.writeText(buildReferralLink(a.code, a.username || a.full_name));
    toast({ title: 'Referral link copied' });
  };


  const visible = useMemo(() => {
    const filtered = ambassadors.filter((a) =>
      statusFilter === 'all' ? true : statusFilter === 'active' ? a.is_active : !a.is_active,
    );
    return [...filtered].sort((a, b) => {
      if (sortKey === 'conversion') return conversion(b) - conversion(a);
      return Number(b[sortKey]) - Number(a[sortKey]);
    });
  }, [ambassadors, sortKey, statusFilter]);

  if (loading || !authorized) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ambassador Management</h1>
          <p className="text-gray-600 mt-2">Assign, track, and manage referral ambassadors.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Add ambassador</CardTitle>
            <CardDescription>
              Enter the email of an existing Viralist influencer account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="email"
                placeholder="creator@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={255}
              />
              <Button onClick={addAmbassador} disabled={adding || !email.trim()}>
                {adding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
                Add ambassador
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-lg">Ambassadors ({visible.length})</CardTitle>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
                <SelectTrigger className="w-[190px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clicks">Sort: Clicks</SelectItem>
                  <SelectItem value="signups">Sort: Signups</SelectItem>
                  <SelectItem value="activated">Sort: Completed task</SelectItem>
                  <SelectItem value="conversion">Sort: Conversion rate</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {fetching ? (
              <div className="py-10 text-center text-gray-500">Loading…</div>
            ) : visible.length === 0 ? (
              <div className="py-10 text-center text-gray-500">No ambassadors yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Username</th>
                      <th className="py-2 pr-4">Link</th>
                      <th className="py-2 pr-4 text-right">Clicks</th>
                      <th className="py-2 pr-4 text-right">Signups</th>
                      <th className="py-2 pr-4 text-right">Activated</th>
                      <th className="py-2 pr-4 text-right">Conv.</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((a) => (
                      <tr key={a.id} className="border-b last:border-0">
                        <td className="py-2.5 pr-4 font-medium">{a.full_name || '—'}</td>
                        <td className="py-2.5 pr-4 text-gray-600">{a.email || '—'}</td>
                        <td className="py-2.5 pr-4 text-gray-600">@{a.username || '—'}</td>
                        <td className="py-2.5 pr-4">
                          <button
                            onClick={() => copyLink(a)}
                            className="inline-flex items-center gap-1 text-pink-600 hover:underline"
                          >
                            <Copy className="w-3.5 h-3.5" /> {a.code}
                          </button>
                        </td>
                        <td className="py-2.5 pr-4 text-right">{a.clicks}</td>
                        <td className="py-2.5 pr-4 text-right">{a.signups}</td>
                        <td className="py-2.5 pr-4 text-right">{a.activated}</td>
                        <td className="py-2.5 pr-4 text-right">{conversion(a).toFixed(0)}%</td>
                        <td className="py-2.5 pr-4">
                          <Badge variant={a.is_active ? 'default' : 'secondary'}>
                            {a.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="py-2.5 whitespace-nowrap">
                          <Button size="sm" variant="ghost" onClick={() => openAmbassador(a)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => removeAmbassador(a)}
                            aria-label="Remove ambassador"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selected?.full_name || selected?.email} — referred users
            </DialogTitle>
          </DialogHeader>
          {referralsLoading ? (
            <div className="py-8 text-center text-gray-500">Loading…</div>
          ) : referrals.length === 0 ? (
            <div className="py-8 text-center text-gray-500">No referrals yet.</div>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto divide-y">
              {referrals.map((r) => (
                <div key={r.referred_user_id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{r.full_name || r.username || 'Creator'}</p>
                    <p className="text-xs text-gray-500">
                      {r.email ? `${r.email} · ` : ''}
                      Joined {new Date(r.referred_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={r.is_banned ? 'destructive' : 'secondary'}>
                      {r.is_banned ? 'Banned' : 'Active'}
                    </Badge>
                    <Badge variant={r.activated_at ? 'default' : 'outline'}>
                      {r.activated_at ? 'Completed task' : 'No task yet'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAmbassadors;
