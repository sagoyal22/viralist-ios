import { useEffect, useState } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, X, Compass, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';


interface CategoryRequest {
  id: string;
  category_name: string;
  note: string | null;
  status: string;
  created_at: string;
}

const AdminExplore = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<CategoryRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('category_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
      toast.error('Failed to load category requests');
    } else {
      setRequests((data as CategoryRequest[]) || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadRequests();
  }, []);


  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('category_requests')
      .update({
        status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user?.id || null,
      })
      .eq('id', id);

    if (error) {
      console.error(error);
      toast.error('Failed to update request');
      return;
    }

    toast.success(`Marked as ${status}`);
    loadRequests();
  };


  const deleteCategory = async (id: string) => {
  const confirmed = window.confirm(
    "Delete this category? This will remove it from Explore."
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from('category_requests')
    .delete()
    .eq('id', id);

  if (error) {
    console.error(error);
    toast.error('Failed to delete category');
    return;
  }

  toast.success('Category deleted');
  loadRequests();
};

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        <div className="mb-5 sm:mb-8">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-pink-600" />

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Explore Management
            </h1>
          </div>

          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Review category suggestions from the community.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-gray-500">
              Loading category suggestions...
            </p>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border bg-white p-6 text-center">
            <p className="font-semibold text-gray-900">
              No category suggestions yet
            </p>

            <p className="text-sm text-gray-500 mt-1">
              New suggestions from Explore will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((request) => (
              <div
                key={request.id}
                className="rounded-2xl border bg-white p-4 sm:p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900 break-words">
                      {request.category_name}
                    </h2>

                    <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
                      {new Date(request.created_at).toLocaleString()}
                    </p>
                  </div>

                  <Badge
                    variant={request.status === 'new' ? 'default' : 'secondary'}
                    className="capitalize shrink-0"
                  >
                    {request.status}
                  </Badge>
                </div>

                {request.note && (
                  <div className="mt-3 rounded-xl bg-gray-50 p-3">
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
                      User note
                    </p>

                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {request.note}
                    </p>
                  </div>
                )}

                {request.status === 'new' && (
                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(request.id, 'approved')}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Approve
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus(request.id, 'dismissed')}
                    >
                      <X className="w-4 h-4 mr-1" />
                      Dismiss
                    </Button>
                  </div>
                )}
            
         {request.status === 'approved' && (
            <div className="flex justify-end mt-4">
                <Button
                size="sm"
                variant="destructive"
                onClick={() => deleteCategory(request.id)}
                >
                <Trash2 className="w-4 h-4 mr-1" />
                Delete category
                </Button>
            </div>
                )}


              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminExplore;