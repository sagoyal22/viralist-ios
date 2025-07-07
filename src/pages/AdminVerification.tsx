import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { VerificationCard } from '@/components/admin/VerificationCard';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const AdminVerification = () => {
  const { toast } = useToast();
  const [verificationQueue, setVerificationQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    fetchVerificationQueue();
  }, []);

  const fetchVerificationQueue = async () => {
    try {
      console.log('Fetching verification queue...');
      
      // First, let's check the admin_verification_queue table directly
      const { data: adminQueueData, error: adminQueueError } = await supabase
        .from('admin_verification_queue')
        .select('*')
        .order('created_at', { ascending: false });

      if (adminQueueError) {
        console.error('Error fetching admin queue:', adminQueueError);
      } else {
        console.log('Admin verification queue data:', adminQueueData);
      }

      // Get all influencers with detailed logging
      const { data: influencersData, error: influencersError } = await supabase
        .from('influencers')
        .select('*')
        .order('created_at', { ascending: false });

      if (influencersError) {
        console.error('Error fetching influencers:', influencersError);
        throw influencersError;
      }

      console.log('Found influencers:', influencersData?.length || 0);
      console.log('Influencers data:', influencersData);

      // If we have influencers but no admin queue entries, create them
      if (influencersData && influencersData.length > 0) {
        for (const influencer of influencersData) {
          // Check if this influencer already has an admin queue entry
          const existingEntry = adminQueueData?.find(entry => entry.user_id === influencer.user_id);
          
          if (!existingEntry) {
            console.log('Creating missing admin queue entry for:', influencer.user_id);
            const { error: createError } = await supabase
              .from('admin_verification_queue')
              .insert({
                user_id: influencer.user_id,
                instagram_handle: influencer.instagram_handle,
                follower_count: influencer.follower_count || 0,
                status: influencer.verification_status || 'pending'
              });
            
            if (createError) {
              console.error('Error creating admin queue entry:', createError);
            }
          }
        }
        
        // Refetch admin queue after creating missing entries
        const { data: updatedAdminQueue } = await supabase
          .from('admin_verification_queue')
          .select('*')
          .order('created_at', { ascending: false });
        
        console.log('Updated admin queue:', updatedAdminQueue);
      }

      // Transform influencers data to match expected format for VerificationCard
      const transformedData = influencersData?.map(influencer => {
        console.log('Processing influencer:', {
          id: influencer.id,
          email: influencer.email,
          verification_status: influencer.verification_status,
          is_verified: influencer.is_verified
        });
        
        return {
          id: influencer.id,
          user_id: influencer.user_id,
          instagram_handle: influencer.instagram_handle,
          follower_count: influencer.follower_count,
          status: influencer.verification_status || 'pending',
          created_at: influencer.created_at,
          reviewed_at: null,
          notes: influencer.pending_reason,
          influencers: influencer // Include full influencer data
        };
      }) || [];

      console.log('Transformed verification queue:', transformedData.length, 'items');
      console.log('Pending items:', transformedData.filter(item => item.status === 'pending').length);
      
      setVerificationQueue(transformedData);
      
    } catch (error: any) {
      console.error('Error fetching verification queue:', error);
      toast({
        title: "Error",
        description: `Failed to load verification queue: ${error.message}`,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const approveUser = async (queueId: string, userId: string) => {
    try {
      console.log('Approving user:', { queueId, userId });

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

      if (influencerError) {
        console.error('Influencer update error:', influencerError);
        throw influencerError;
      }

      // Try to update admin queue status if record exists
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          notes: 'Manually approved by admin'
        })
        .eq('user_id', userId);

      if (queueError) {
        console.error('Queue update error (non-blocking):', queueError);
        // Don't fail the process if queue update fails
      }

      toast({
        title: "User Approved",
        description: "The user has been successfully verified and can now access all features.",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      console.error('Approval error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const rejectUser = async (queueId: string, userId: string) => {
    try {
      console.log('Rejecting user:', { queueId, userId });

      // Update influencer verification status
      const { error: influencerError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'rejected',
          is_verified: false,
          pending_reason: 'Application rejected after manual review. Please ensure you follow @viraalist and have at least 100 followers.'
        })
        .eq('user_id', userId);

      if (influencerError) {
        console.error('Influencer update error:', influencerError);
        throw influencerError;
      }

      // Try to update admin queue status if record exists
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          notes: 'Rejected by admin'
        })
        .eq('user_id', userId);

      if (queueError) {
        console.error('Queue update error (non-blocking):', queueError);
        // Don't fail the process if queue update fails
      }

      toast({
        title: "User Rejected",
        description: "The user application has been rejected.",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      console.error('Rejection error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const removeInfluencer = async (queueId: string, userId: string) => {
    try {
      console.log('Removing influencer:', { queueId, userId });

      // Soft delete by updating verification status and marking as removed
      const { error: influencerError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'rejected',
          is_verified: false,
          pending_reason: 'Account removed by administrator'
        })
        .eq('user_id', userId);

      if (influencerError) {
        console.error('Influencer removal error:', influencerError);
        throw influencerError;
      }

      // Try to update admin queue status if record exists
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          notes: 'Account removed by administrator'
        })
        .eq('user_id', userId);

      if (queueError) {
        console.error('Queue update error (non-blocking):', queueError);
      }

      toast({
        title: "Influencer Removed",
        description: "Influencer account removed successfully",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      console.error('Removal error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const filteredQueue = verificationQueue.filter(item => {
    console.log('Filtering item:', item.status, 'for tab:', activeTab);
    if (activeTab === 'pending') return item.status === 'pending';
    if (activeTab === 'approved') return item.status === 'approved';
    if (activeTab === 'rejected') return item.status === 'rejected';
    return true;
  });

  console.log('Filtered queue for', activeTab, ':', filteredQueue.length, 'items');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <AdminHeader />
        <div className="flex items-center justify-center pt-20">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <AdminHeader />
      <div className="max-w-6xl mx-auto p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">Influencer Verification</h1>
          <p className="text-gray-600">Review and approve influencer applications</p>
          <p className="text-sm text-gray-500 mt-2">Total influencers: {verificationQueue.length}</p>
          {verificationQueue.length === 0 && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm">
                No influencers found. If you just created an account, make sure:
                <br />• The account email was confirmed
                <br />• The influencer profile was created with verification_status = 'pending'
                <br />• Check the browser console for detailed logs
                <br />• The page will auto-create missing admin queue entries
              </p>
            </div>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">Pending ({verificationQueue.filter(item => item.status === 'pending').length})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({verificationQueue.filter(item => item.status === 'approved').length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({verificationQueue.filter(item => item.status === 'rejected').length})</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            <div className="space-y-4">
              {filteredQueue.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-gray-500">No {activeTab} verifications</p>
                  </CardContent>
                </Card>
              ) : (
                filteredQueue.map((item) => (
                  <VerificationCard
                    key={item.id}
                    item={item}
                    onApprove={approveUser}
                    onReject={rejectUser}
                    onRemove={removeInfluencer}
                    showRemove={activeTab === 'approved'}
                  />
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminVerification;
