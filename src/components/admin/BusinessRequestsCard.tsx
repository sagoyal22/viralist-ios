import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Inbox, Check, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface BusinessRequest {
  id: string;
  business_name: string;
  note: string | null;
  status: string;
  created_at: string;
  requested_by: string;
}

export const BusinessRequestsCard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<BusinessRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('business_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      console.error(error);
    } else {
      setRequests((data as BusinessRequest[]) ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('business_requests')
      .update({
        status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user?.id ?? null,
      })
      .eq('id', id);
    if (error) {
      toast.error('Failed to update request');
      return;
    }
    toast.success(`Marked as ${status}`);
    load();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Inbox className="h-4 w-4" />
          Business Requests
        </CardTitle>
        <CardDescription>Influencer-submitted business suggestions</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-gray-600">Loading...</p>
        ) : requests.length === 0 ? (
          <p className="text-sm text-gray-600">No requests yet</p>
        ) : (
          <div className="space-y-3 max-h-[420px] overflow-y-auto">
            {requests.map((r) => (
              <div
                key={r.id}
                className="border rounded-lg p-3 flex flex-col gap-2 bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {r.business_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(r.created_at).toLocaleString()}
                    </p>
                  </div>
                  <Badge
                    variant={r.status === 'new' ? 'default' : 'secondary'}
                    className="capitalize"
                  >
                    {r.status}
                  </Badge>
                </div>
                {r.note && (
                  <p className="text-xs text-gray-700 whitespace-pre-wrap">{r.note}</p>
                )}
                {r.status === 'new' && (
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(r.id, 'added')}
                    >
                      <Check className="h-3.5 w-3.5 mr-1" /> Added
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus(r.id, 'dismissed')}
                    >
                      <X className="h-3.5 w-3.5 mr-1" /> Dismiss
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
