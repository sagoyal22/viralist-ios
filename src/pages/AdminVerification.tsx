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
      console.log('AdminVerification: Starting to fetch verification queue...');
      setLoading(true);
      
      // Clean up invalid entries first
      await cleanupInvalidEntries();
      
      // Fetch from admin_verification_queue table
      const { data: queueData, error: queueError } = await supabase
        .from('admin_verification_queue')
        .select('*')
        .order('created_at', { ascending: false });

      if (queueError) {
        console.error('AdminVerification: Queue fetch error:', queueError);
        throw queueError;
      }

      console.log('AdminVerification: Raw queue data:', queueData);

      // For each queue entry, fetch the corresponding data and validate
      const validEntries = [];
      const invalidEntries = [];
      
      if (queueData && queueData.length > 0) {
        console.log('AdminVerification: Processing queue entries...');
        
        for (const queueItem of queueData) {
          console.log(`Processing queue item for user: ${queueItem.user_id}`);
          
          // Fetch influencer data for this user
          const { data: influencerData, error: influencerError } = await supabase
            .from('influencers')
            .select('*')
            .eq('user_id', queueItem.user_id)
            .maybeSingle();

          if (influencerError) {
            console.error('AdminVerification: Error fetching influencer for user:', queueItem.user_id, influencerError);
            invalidEntries.push({ queueItem, reason: 'influencer_fetch_error', error: influencerError });
            continue;
          }

          // Fetch user account data
          const { data: userAccountData, error: userAccountError } = await supabase
            .from('user_accounts')
            .select('*')
            .eq('user_id', queueItem.user_id)
            .maybeSingle();

          if (userAccountError) {
            console.error('AdminVerification: Error fetching user account for user:', queueItem.user_id, userAccountError);
            invalidEntries.push({ queueItem, reason: 'user_account_fetch_error', error: userAccountError });
          }

          // Detailed validation logging
          const hasValidInfluencerData = influencerData && 
            influencerData.full_name && 
            influencerData.email && 
            influencerData.instagram_handle;
          
          const hasValidUserAccountData = userAccountData && 
            userAccountData.email && 
            userAccountData.instagram_handle;

          console.log(`Validation for user ${queueItem.user_id}:`, {
            hasInfluencerRecord: !!influencerData,
            hasUserAccountRecord: !!userAccountData,
            hasValidInfluencerData,
            hasValidUserAccountData,
            influencerData: influencerData ? {
              hasFullName: !!influencerData.full_name,
              hasEmail: !!influencerData.email,
              hasInstagramHandle: !!influencerData.instagram_handle
            } : null,
            userAccountData: userAccountData ? {
              hasEmail: !!userAccountData.email,
              hasInstagramHandle: !!userAccountData.instagram_handle
            } : null
          });

          if (!hasValidInfluencerData || !hasValidUserAccountData) {
            console.log('AdminVerification: Invalid entry for user:', queueItem.user_id);
            invalidEntries.push({ 
              queueItem, 
              reason: 'missing_data', 
              details: {
                hasValidInfluencerData,
                hasValidUserAccountData,
                influencerData: influencerData ? 'exists' : 'missing',
                userAccountData: userAccountData ? 'exists' : 'missing'
              }
            });
            continue;
          }

          // Transform to expected format for valid entries only
          const transformedItem = {
            id: queueItem.id,
            user_id: queueItem.user_id,
            instagram_handle: queueItem.instagram_handle || userAccountData.instagram_handle,
            follower_count: queueItem.follower_count || influencerData.follower_count,
            status: queueItem.status,
            created_at: queueItem.created_at,
            reviewed_at: queueItem.reviewed_at,
            notes: queueItem.notes,
            has_influencer_record: true,
            has_user_account_record: true,
            influencers: {
              full_name: influencerData.full_name,
              email: influencerData.email,
              verification_status: queueItem.status,
              is_verified: influencerData.is_verified,
              instagram_handle: influencerData.instagram_handle,
              tiktok_handle: influencerData.tiktok_handle,
              follower_count: influencerData.follower_count,
              created_at: influencerData.created_at
            }
          };

          validEntries.push(transformedItem);
        }
      }

      console.log('AdminVerification: Valid entries processed:', validEntries.length);
      console.log('AdminVerification: Invalid entries found:', invalidEntries.length);
      
      if (invalidEntries.length > 0) {
        console.log('AdminVerification: Invalid entries details:', invalidEntries);
      }
      
      setVerificationQueue(validEntries);
      
    } catch (error: any) {
      console.error('AdminVerification: Error in fetchVerificationQueue:', error);
      toast({
        title: "Error",
        description: "Failed to load verification queue",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const cleanupInvalidEntries = async () => {
    try {
      console.log('AdminVerification: Cleaning up invalid entries...');
      
      // Get all queue entries
      const { data: allEntries, error: fetchError } = await supabase
        .from('admin_verification_queue')
        .select('id, user_id');

      if (fetchError || !allEntries) {
        console.error('Error fetching entries for cleanup:', fetchError);
        return;
      }

      const invalidEntryIds = [];

      for (const entry of allEntries) {
        // Check if both influencer and user account exist with valid data
        const { data: influencerData } = await supabase
          .from('influencers')
          .select('full_name, email, instagram_handle')
          .eq('user_id', entry.user_id)
          .maybeSingle();

        const { data: userAccountData } = await supabase
          .from('user_accounts')
          .select('email, instagram_handle')
          .eq('user_id', entry.user_id)
          .maybeSingle();

        const hasValidData = influencerData && 
          influencerData.full_name && 
          influencerData.email && 
          influencerData.instagram_handle &&
          userAccountData &&
          userAccountData.email &&
          userAccountData.instagram_handle;

        if (!hasValidData) {
          invalidEntryIds.push(entry.id);
          console.log(`Marking entry ${entry.id} for cleanup - missing data for user ${entry.user_id}`);
        }
      }

      if (invalidEntryIds.length > 0) {
        console.log('AdminVerification: Removing invalid entries:', invalidEntryIds);
        
        const { error: deleteError } = await supabase
          .from('admin_verification_queue')
          .delete()
          .in('id', invalidEntryIds);

        if (deleteError) {
          console.error('Error cleaning up invalid entries:', deleteError);
        } else {
          console.log('AdminVerification: Successfully cleaned up', invalidEntryIds.length, 'invalid entries');
        }
      } else {
        console.log('AdminVerification: No invalid entries found to clean up');
      }
    } catch (error) {
      console.error('AdminVerification: Error during cleanup:', error);
    }
  };

  const approveUser = async (queueId: string, userId: string, forceApprove = false) => {
    try {
      console.log('AdminVerification: Starting approval process for user:', { queueId, userId, forceApprove });

      // Update influencer record to approved status
      const { data: updatedInfluencer, error: influencerError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'approved',
          is_verified: true,
          follows_viralist: true,
          pending_reason: null
        })
        .eq('user_id', userId)
        .select('*')
        .single();

      if (influencerError) {
        console.error('AdminVerification: Influencer update error:', influencerError);
        throw new Error(`Failed to update influencer: ${influencerError.message}`);
      }

      console.log('AdminVerification: Successfully updated influencer:', updatedInfluencer);

      // Update queue status
      const { data: updatedQueue, error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', queueId)
        .select('*')
        .single();

      if (queueError) {
        console.error('AdminVerification: Queue update error:', queueError);
        throw new Error(`Failed to update queue: ${queueError.message}`);
      }

      console.log('AdminVerification: Successfully updated queue:', updatedQueue);

      toast({
        title: "User Approved",
        description: "User has been successfully verified and can now access the platform.",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      console.error('AdminVerification: Approval error:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to approve user',
        variant: "destructive"
      });
    }
  };

  const rejectUser = async (queueId: string, userId: string) => {
    try {
      console.log('AdminVerification: Rejecting user:', { queueId, userId });

      // Update influencer record to rejected status
      const { error: updateInfluencerError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'rejected',
          is_verified: false,
          pending_reason: 'Your application was rejected during manual review. Please ensure you meet all requirements and try again.'
        })
        .eq('user_id', userId);

      if (updateInfluencerError) {
        console.error('AdminVerification: Error updating influencer:', updateInfluencerError);
        throw updateInfluencerError;
      }

      // Update queue status to rejected
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', queueId);

      if (queueError) {
        console.error('AdminVerification: Queue update error:', queueError);
        throw queueError;
      }

      toast({
        title: "User Rejected",
        description: "The user application has been rejected.",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      console.error('AdminVerification: Rejection error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const removeInfluencer = async (queueId: string, userId: string) => {
    try {
      console.log('AdminVerification: Removing influencer:', { queueId, userId });

      // Delete the influencer record completely
      const { error: deleteInfluencerError } = await supabase
        .from('influencers')
        .delete()
        .eq('user_id', userId);

      if (deleteInfluencerError) {
        console.error('AdminVerification: Influencer removal error:', deleteInfluencerError);
        throw deleteInfluencerError;
      }

      // Delete user account record as well
      const { error: deleteUserAccountError } = await supabase
        .from('user_accounts')
        .delete()
        .eq('user_id', userId);

      if (deleteUserAccountError) {
        console.error('AdminVerification: User account removal error:', deleteUserAccountError);
      }

      // Remove from queue
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .delete()
        .eq('id', queueId);

      if (queueError) {
        console.error('AdminVerification: Queue removal error:', queueError);
        throw queueError;
      }

      toast({
        title: "Influencer Removed",
        description: "Influencer account removed completely. User can now re-signup.",
      });

      fetchVerificationQueue();
    } catch (error: any) {
      console.error('AdminVerification: Removal error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const filteredQueue = verificationQueue.filter(item => {
    if (activeTab === 'pending') return item.status === 'pending';
    if (activeTab === 'approved') return item.status === 'approved';
    if (activeTab === 'rejected') return item.status === 'rejected';
    return true;
  });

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
                    onApprove={(queueId, userId) => approveUser(queueId, userId, false)}
                    onForceApprove={(queueId, userId) => approveUser(queueId, userId, true)}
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
