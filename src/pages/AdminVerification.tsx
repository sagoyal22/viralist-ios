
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
      
      // Fetch from admin_verification_queue table to match dashboard logic
      const { data: queueData, error: queueError } = await supabase
        .from('admin_verification_queue')
        .select('*')
        .order('created_at', { ascending: false });

      if (queueError) {
        console.error('AdminVerification: Queue fetch error:', queueError);
        throw queueError;
      }

      console.log('AdminVerification: Raw queue data:', queueData);

      // For each queue entry, fetch the corresponding influencer data
      const transformedData = [];
      
      if (queueData && queueData.length > 0) {
        console.log('AdminVerification: Processing queue entries...');
        
        for (const queueItem of queueData) {
          // Fetch influencer data for this user
          const { data: influencerData, error: influencerError } = await supabase
            .from('influencers')
            .select('*')
            .eq('user_id', queueItem.user_id)
            .maybeSingle();

          if (influencerError) {
            console.error('AdminVerification: Error fetching influencer for user:', queueItem.user_id, influencerError);
            continue;
          }

          console.log('AdminVerification: Influencer data for user', queueItem.user_id, ':', influencerData);

          // Also fetch user account data
          const { data: userAccountData, error: userAccountError } = await supabase
            .from('user_accounts')
            .select('*')
            .eq('user_id', queueItem.user_id)
            .maybeSingle();

          if (userAccountError) {
            console.error('AdminVerification: Error fetching user account for user:', queueItem.user_id, userAccountError);
          }

          console.log('AdminVerification: User account data for user', queueItem.user_id, ':', userAccountData);

          // Transform to match expected format
          const transformedItem = {
            id: queueItem.id,
            user_id: queueItem.user_id,
            instagram_handle: queueItem.instagram_handle || userAccountData?.instagram_handle || influencerData?.instagram_handle,
            follower_count: queueItem.follower_count || influencerData?.follower_count,
            status: queueItem.status,
            created_at: queueItem.created_at,
            reviewed_at: queueItem.reviewed_at,
            notes: queueItem.notes,
            has_influencer_record: !!influencerData,
            has_user_account_record: !!userAccountData,
            influencers: {
              full_name: influencerData?.full_name || 'Unknown User',
              email: userAccountData?.email || influencerData?.email || 'No email',
              verification_status: queueItem.status,
              is_verified: influencerData?.is_verified || false,
              instagram_handle: queueItem.instagram_handle || userAccountData?.instagram_handle || influencerData?.instagram_handle,
              tiktok_handle: userAccountData?.tiktok_handle || influencerData?.tiktok_handle,
              follower_count: queueItem.follower_count || influencerData?.follower_count,
              created_at: influencerData?.created_at || queueItem.created_at
            }
          };

          transformedData.push(transformedItem);
        }
      }

      console.log('AdminVerification: Transformed verification data:', transformedData);
      console.log('AdminVerification: Total entries processed:', transformedData.length);
      
      setVerificationQueue(transformedData);
    } catch (error: any) {
      console.error('AdminVerification: Error in fetchVerificationQueue:', error);
      toast({
        title: "Error",
        description: "Failed to load verification queue",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      console.log('AdminVerification: Finished loading verification queue');
    }
  };

  const approveUser = async (queueId: string, userId: string, forceApprove = false) => {
    try {
      console.log('AdminVerification: Starting approval process for user:', { queueId, userId, forceApprove });

      // First, check if user account exists
      const { data: userAccount, error: userAccountError } = await supabase
        .from('user_accounts')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (userAccountError) {
        console.error('AdminVerification: Error checking user account:', userAccountError);
        throw new Error(`Failed to check user account: ${userAccountError.message}`);
      }

      console.log('AdminVerification: User account data:', userAccount);

      // Check if influencer record exists
      const { data: existingInfluencer, error: checkError } = await supabase
        .from('influencers')
        .select('id, user_id, is_verified, verification_status')
        .eq('user_id', userId)
        .maybeSingle();

      if (checkError) {
        console.error('AdminVerification: Error checking existing influencer:', checkError);
        throw new Error(`Failed to check existing influencer: ${checkError.message}`);
      }

      console.log('AdminVerification: Existing influencer data:', existingInfluencer);

      // If no influencer record exists, create one (this handles the missing record issue)
      if (!existingInfluencer) {
        console.log('AdminVerification: No influencer record found, creating one...');
        
        if (!userAccount) {
          throw new Error('No user account found - cannot create influencer profile without email and social media data');
        }

        // Get queue item data for creating influencer
        const { data: queueItem } = await supabase
          .from('admin_verification_queue')
          .select('*')
          .eq('id', queueId)
          .single();

        if (!queueItem) {
          throw new Error('Queue item not found');
        }

        // Generate viral username
        const { data: viralUsername, error: usernameError } = await supabase
          .rpc('generate_viral_username');

        if (usernameError) {
          console.error('Error generating viral username:', usernameError);
          throw usernameError;
        }

        // Create the missing influencer record
        const { data: newInfluencer, error: createError } = await supabase
          .from('influencers')
          .insert({
            user_id: userId,
            user_account_id: userAccount.id,
            username: userAccount.instagram_handle || userAccount.tiktok_handle || 'user',
            full_name: 'User', // Default value
            email: userAccount.email,
            follower_count: queueItem.follower_count || 0,
            platform: 'instagram' as any,
            terms_accepted: true,
            verification_status: 'approved',
            is_verified: true,
            pending_reason: null,
            follows_viralist: true,
            viral_username: viralUsername
          })
          .select('*')
          .single();

        if (createError) {
          console.error('AdminVerification: Error creating influencer:', createError);
          throw new Error(`Failed to create influencer: ${createError.message}`);
        }

        console.log('AdminVerification: Created new influencer:', newInfluencer);
      } else {
        // Update existing influencer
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

        // Verify the update was successful
        if (!updatedInfluencer || updatedInfluencer.is_verified !== true || updatedInfluencer.verification_status !== 'approved') {
          console.error('AdminVerification: Update verification failed - data not as expected:', updatedInfluencer);
          throw new Error('Verification update was not successful');
        }
      }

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
      console.log('AdminVerification: Approval process completed successfully for user:', userId);

      toast({
        title: "User Approved",
        description: `User has been successfully verified${forceApprove ? ' (Force Approved)' : ''}.`,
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

      // Update influencer record to rejected status (don't delete - let auth handle it)
      const { error: updateInfluencerError } = await supabase
        .from('influencers')
        .update({
          verification_status: 'rejected',
          is_verified: false,
          pending_reason: 'Your application was rejected. Please sign up again with a new account.'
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

      // Also clean up regular verification queue
      await supabase
        .from('verification_queue')
        .update({
          status: 'rejected'
        })
        .eq('user_id', userId);

      toast({
        title: "User Rejected",
        description: "The user application has been rejected. They will be signed out and need to sign up again.",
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

      // Update queue status
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', queueId);

      if (queueError) {
        console.error('AdminVerification: Queue removal error:', queueError);
        throw queueError;
      }

      toast({
        title: "Influencer Removed",
        description: "Influencer account removed successfully and can now re-signup",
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
