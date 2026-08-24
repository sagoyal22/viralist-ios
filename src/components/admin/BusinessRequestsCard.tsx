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
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="flex items-center gap-2 text-lg sm:text-2xl">
          <Inbox className="h-4 w-4" />
          Business Requests
        </CardTitle>
  
        <CardDescription className="text-xs sm:text-sm">
          Influencer-submitted business suggestions
        </CardDescription>
      </CardHeader>
  
      <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
        {loading ? (
          <p className="text-sm text-gray-600">Loading...</p>
        ) : requests.length === 0 ? (
          <p className="text-sm text-gray-600">No requests yet</p>
        ) : (
          <div className="space-y-2.5 max-h-[300px] sm:max-h-[420px] overflow-y-auto pr-1">
            {requests.map((r) => (
              <div
                key={r.id}
                className="border rounded-xl p-3 sm:p-4 bg-white"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {r.business_name}
                    </p>
  
                    <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                      {new Date(r.created_at).toLocaleString()}
                    </p>
                  </div>
  
                  <Badge
                    variant={r.status === 'new' ? 'default' : 'secondary'}
                    className="capitalize text-[10px] sm:text-xs px-2 py-0.5 shrink-0"
                  >
                    {r.status}
                  </Badge>
                </div>
  
                {/* Note */}
                {r.note && (
                  <p className="text-[11px] sm:text-xs text-gray-700 whitespace-pre-wrap mt-2 leading-relaxed">
                    {r.note}
                  </p>
                )}
  
                {/* Actions */}
                {r.status === 'new' && (
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(r.id, 'added')}
                      className="h-8 px-3 text-xs"
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Added
                    </Button>
  
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus(r.id, 'dismissed')}
                      className="h-8 px-3 text-xs"
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      Dismiss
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
