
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
      console.log('AdminVerification: Fetching verification queue...');
      setLoading(true);
      
      // Fetch queue entries first
      const { data: queueData, error: queueError } = await supabase
        .from('admin_verification_queue')
        .select('*')
        .order('created_at', { ascending: false });

      if (queueError) {
        console.error('AdminVerification: Queue fetch error:', queueError);
        throw queueError;
      }

      console.log('AdminVerification: Raw queue data:', queueData);

      if (!queueData || queueData.length === 0) {
        console.log('AdminVerification: No queue entries found');
        setVerificationQueue([]);
        return;
      }

      // Get all user IDs from the queue
      const userIds = queueData.map(item => item.user_id);

      // Fetch influencer data for these users
      const { data: influencersData, error: influencersError } = await supabase
        .from('influencers')
        .select('*')
        .in('user_id', userIds);

      if (influencersError) {
        console.error('AdminVerification: Influencers fetch error:', influencersError);
      }

      // Fetch user account data for these users
      const { data: userAccountsData, error: userAccountsError } = await supabase
        .from('user_accounts')
        .select('*')
        .in('user_id', userIds);

      if (userAccountsError) {
        console.error('AdminVerification: User accounts fetch error:', userAccountsError);
      }

      console.log('AdminVerification: Influencers data:', influencersData);
      console.log('AdminVerification: User accounts data:', userAccountsData);

      // Process the data to create enriched entries
      const enrichedEntries = queueData.map(queueItem => {
        console.log(`Processing queue item:`, queueItem);
        
        // Find matching influencer and user account data
        const influencerData = influencersData?.find(inf => inf.user_id === queueItem.user_id);
        const userAccountData = userAccountsData?.find(acc => acc.user_id === queueItem.user_id);
        
        // Determine the best email source
        const email = influencerData?.email || 
                     userAccountData?.email || 
                     'No email';
        
        // Determine the best name source
        const fullName = influencerData?.full_name || 
                        'Missing Profile Data';
        
        // Determine the best Instagram handle
        const instagramHandle = influencerData?.instagram_handle || 
                               userAccountData?.instagram_handle || 
                               queueItem.instagram_handle || 
                               'Not provided';
        
        // Determine follower count
        const followerCount = influencerData?.follower_count || 
                             queueItem.follower_count || 
                             0;

        const enrichedItem = {
          id: queueItem.id,
          user_id: queueItem.user_id,
          instagram_handle: instagramHandle,
          follower_count: followerCount,
          status: queueItem.status,
          created_at: queueItem.created_at,
          reviewed_at: queueItem.reviewed_at,
          notes: queueItem.notes,
          has_influencer_record: !!influencerData,
          has_user_account_record: !!userAccountData,
          influencers: {
            full_name: fullName,
            email: email,
            verification_status: influencerData?.verification_status || 'pending',
            is_verified: influencerData?.is_verified || false,
            instagram_handle: instagramHandle,
            tiktok_handle: influencerData?.tiktok_handle || userAccountData?.tiktok_handle,
            follower_count: followerCount,
            created_at: influencerData?.created_at || queueItem.created_at,
            profile_image_url: influencerData?.profile_image_url,
            viral_username: influencerData?.viral_username
          }
        };

        console.log(`Created enriched entry:`, enrichedItem);
        return enrichedItem;
      });

      console.log('AdminVerification: Total enriched entries:', enrichedEntries.length);
      setVerificationQueue(enrichedEntries);
      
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

  const approveUser = async (queueId: string, userId: string, forceApprove = false) => {
    try {
      console.log('AdminVerification: Approving user:', { queueId, userId });

      // Update influencer record to approved status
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
        console.error('AdminVerification: Influencer update error:', influencerError);
        throw new Error(`Failed to update influencer: ${influencerError.message}`);
      }

      // Update queue status
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', queueId);

      if (queueError) {
        console.error('AdminVerification: Queue update error:', queueError);
        throw new Error(`Failed to update queue: ${queueError.message}`);
      }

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
