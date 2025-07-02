
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Users, Instagram } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AdminVerification = () => {
  const { toast } = useToast();
  const [verificationQueue, setVerificationQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVerificationQueue();
  }, []);

  const fetchVerificationQueue = async () => {
    const { data, error } = await supabase
      .from('admin_verification_queue')
      .select(`
        *,
        influencers!inner(full_name, email, verification_status, is_verified)
      `)
      .order('created_at', { ascending: false });

    if (data) {
      setVerificationQueue(data);
    }
    setLoading(false);
  };

  const approveUser = async (queueId: string, userId: string) => {
    try {
      // Update influencer verification status
      const { error: influencerError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'approved',
          is_verified: true,
          follows_viralist: true,
          pending_reason: null
        })
        .eq('user_id', userId);

      if (influencerError) throw influencerError;

      // Update admin queue status
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          notes: 'Manually approved by admin'
        })
        .eq('id', queueId);

      if (queueError) throw queueError;

      toast({
        title: "User Approved",
        description: "The user has been successfully verified and can now access all features.",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const rejectUser = async (queueId: string, userId: string) => {
    try {
      // Update influencer verification status
      const { error: influencerError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'rejected',
          is_verified: false,
          pending_reason: 'Application rejected after manual review. Please ensure you follow @viraalist and have at least 100 followers.'
        })
        .eq('user_id', userId);

      if (influencerError) throw influencerError;

      // Update admin queue status
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          notes: 'Rejected by admin'
        })
        .eq('id', queueId);

      if (queueError) throw queueError;

      toast({
        title: "User Rejected",
        description: "The user application has been rejected.",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">Admin Verification Dashboard</h1>
          <p className="text-gray-600">Review and approve influencer applications</p>
        </div>

        <div className="space-y-4">
          {verificationQueue.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-gray-500">No pending verifications</p>
              </CardContent>
            </Card>
          ) : (
            verificationQueue.map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-3">
                      <span>{item.influencers?.full_name || 'Unknown User'}</span>
                      <Badge variant={item.status === 'pending' ? 'secondary' : 
                                   item.status === 'approved' ? 'default' : 'destructive'}>
                        {item.status === 'pending' && <Clock className="w-4 h-4 mr-1" />}
                        {item.status === 'approved' && <CheckCircle className="w-4 h-4 mr-1" />}
                        {item.status === 'rejected' && <XCircle className="w-4 h-4 mr-1" />}
                        {item.status}
                      </Badge>
                    </CardTitle>
                    <div className="text-sm text-gray-500">
                      {new Date(item.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <CardDescription>
                    {item.influencers?.email}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <Instagram className="w-5 h-5 text-gray-600" />
                      <span className="font-medium">Instagram:</span>
                      <span>{item.instagram_handle || 'Not provided'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="w-5 h-5 text-gray-600" />
                      <span className="font-medium">Followers:</span>
                      <span>{item.follower_count?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">Meets Minimum:</span>
                      {(item.follower_count || 0) >= 100 ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                  </div>
                  
                  {item.status === 'pending' && (
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => approveUser(item.id, item.user_id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => rejectUser(item.id, item.user_id)}
                        variant="destructive"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  )}
                  
                  {item.reviewed_at && (
                    <div className="text-sm text-gray-500 mt-2">
                      Reviewed: {new Date(item.reviewed_at).toLocaleString()}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminVerification;
