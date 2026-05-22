import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Ticket, Search } from 'lucide-react';
import { format } from 'date-fns';

interface PoolRow {
  id: string;
  task_id: string;
  code: string;
  assigned_voucher_id: string | null;
  assigned_influencer_id: string | null;
  assigned_at: string | null;
  created_at: string;
  task_title?: string | null;
  business_name?: string | null;
  influencer_name?: string | null;
  influencer_handle?: string | null;
  voucher_status?: string | null;
  redeemed_at?: string | null;
}

const AdminCodePools = () => {
  const [rows, setRows] = useState<PoolRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: pool } = await (supabase as any)
        .from('task_code_pool')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000);

      const taskIds = [...new Set((pool || []).map((r: any) => r.task_id))];
      const voucherIds = [...new Set((pool || []).map((r: any) => r.assigned_voucher_id).filter(Boolean))];
      const influencerIds = [...new Set((pool || []).map((r: any) => r.assigned_influencer_id).filter(Boolean))];

      const [tasksRes, vouchersRes, influencersRes] = await Promise.all([
        taskIds.length
          ? supabase.from('tasks').select('id, title, business_id, businesses(business_name)').in('id', taskIds as string[])
          : Promise.resolve({ data: [] as any[] }),
        voucherIds.length
          ? supabase.from('vouchers').select('id, status, redeemed_at').in('id', voucherIds as string[])
          : Promise.resolve({ data: [] as any[] }),
        influencerIds.length
          ? supabase.from('influencers').select('user_id, full_name, instagram_handle, tiktok_handle').in('user_id', influencerIds as string[])
          : Promise.resolve({ data: [] as any[] }),
      ]);

      const tMap = new Map((tasksRes.data || []).map((t: any) => [t.id, t]));
      const vMap = new Map((vouchersRes.data || []).map((v: any) => [v.id, v]));
      const iMap = new Map((influencersRes.data || []).map((i: any) => [i.user_id, i]));

      setRows((pool || []).map((r: any) => {
        const t: any = tMap.get(r.task_id);
        const v: any = r.assigned_voucher_id ? vMap.get(r.assigned_voucher_id) : null;
        const i: any = r.assigned_influencer_id ? iMap.get(r.assigned_influencer_id) : null;
        return {
          ...r,
          task_title: t?.title || null,
          business_name: t?.businesses?.business_name || null,
          influencer_name: i?.full_name || null,
          influencer_handle: i?.instagram_handle || i?.tiktok_handle || null,
          voucher_status: v?.status || null,
          redeemed_at: v?.redeemed_at || null,
        };
      }));
      setLoading(false);
    })();
  }, []);

  const filtered = rows.filter(r => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return [r.code, r.task_title, r.business_name, r.influencer_name, r.influencer_handle]
      .some(v => v && v.toLowerCase().includes(q));
  });

  const assignedCount = rows.filter(r => r.assigned_voucher_id).length;
  const redeemedCount = rows.filter(r => r.voucher_status === 'redeemed').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center gap-3">
          <Ticket className="w-6 h-6 text-pink-600" />
          <div>
            <h1 className="text-2xl font-bold">Code Pool Tracking</h1>
            <p className="text-sm text-muted-foreground">Track which influencer received which POS/coupon code per campaign.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total Codes</p><p className="text-2xl font-bold">{rows.length}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Assigned</p><p className="text-2xl font-bold">{assignedCount}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Redeemed</p><p className="text-2xl font-bold">{redeemedCount}</p></CardContent></Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Pool Codes</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by code, campaign, business, influencer, or handle..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground py-6 text-center">Loading…</p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No code pool entries yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-muted-foreground border-b">
                    <tr>
                      <th className="py-2 pr-4">Code</th>
                      <th className="py-2 pr-4">Business / Campaign</th>
                      <th className="py-2 pr-4">Assigned To</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Assigned At</th>
                      <th className="py-2 pr-4">Redeemed At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(r => (
                      <tr key={r.id} className="border-b last:border-b-0 hover:bg-gray-50">
                        <td className="py-2 pr-4 font-mono font-semibold">{r.code}</td>
                        <td className="py-2 pr-4">
                          <div className="font-medium">{r.business_name || '—'}</div>
                          <div className="text-xs text-muted-foreground">{r.task_title || '—'}</div>
                        </td>
                        <td className="py-2 pr-4">
                          {r.influencer_name ? (
                            <>
                              <div>{r.influencer_name}</div>
                              {r.influencer_handle && <div className="text-xs text-muted-foreground">@{r.influencer_handle}</div>}
                            </>
                          ) : <span className="text-muted-foreground">Unassigned</span>}
                        </td>
                        <td className="py-2 pr-4">
                          {!r.assigned_voucher_id && <Badge variant="secondary">Available</Badge>}
                          {r.voucher_status === 'active' && <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Active</Badge>}
                          {r.voucher_status === 'redeemed' && <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Redeemed</Badge>}
                          {r.voucher_status === 'expired' && <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">Expired</Badge>}
                        </td>
                        <td className="py-2 pr-4 text-xs text-muted-foreground">
                          {r.assigned_at ? format(new Date(r.assigned_at), 'PP p') : '—'}
                        </td>
                        <td className="py-2 pr-4 text-xs text-muted-foreground">
                          {r.redeemed_at ? format(new Date(r.redeemed_at), 'PP p') : '—'}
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
    </div>
  );
};

export default AdminCodePools;
