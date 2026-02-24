import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { VerificationCard } from '@/components/admin/VerificationCard';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { debugLog } from '@/utils/debugLogger';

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
      
      // Fetch admin verification queue data
      const { data: adminQueueData, error: adminQueueError } = await supabase
        .from('admin_verification_queue')
        .select('*')
        .order('created_at', { ascending: false });

      if (adminQueueError) {
        console.error('Error fetching admin queue:', adminQueueError);
        throw adminQueueError;
      }

      console.log('Admin verification queue data:', adminQueueData);

      if (!adminQueueData || adminQueueData.length === 0) {
        console.log('No admin queue data found');
        setVerificationQueue([]);
        return;
      }

      // For each queue item, get user email and create display record
      const transformedData = await Promise.all(
        adminQueueData.map(async (queueItem) => {
          console.log('Processing queue item:', queueItem);
          
          // Try to get user email from Supabase function
          let userEmail = `user-${queueItem.user_id}@unknown.com`;
          let fullName = 'Unknown User';
          
          try {
            const { data: emailData } = await supabase.rpc('get_user_email', {
              user_id: queueItem.user_id
            });
            if (emailData) {
              userEmail = emailData;
              fullName = emailData.split('@')[0];
            }
          } catch (emailError) {
            console.error('Could not fetch user email:', emailError);
          }

          // Try to find matching influencer data
          const { data: matchingInfluencer } = await supabase
            .from('influencers')
            .select('*')
            .eq('user_id', queueItem.user_id)
            .maybeSingle();
          
          console.log('Matching influencer for', queueItem.user_id, ':', matchingInfluencer);
          
          // Use influencer data if available, otherwise create default
          const influencerData = {
            full_name: matchingInfluencer?.full_name || fullName,
            email: matchingInfluencer?.email || userEmail,
            verification_status: queueItem.status || 'pending',
            is_verified: matchingInfluencer?.is_verified || false,
            instagram_handle: queueItem.instagram_handle || matchingInfluencer?.instagram_handle,
            follower_count: queueItem.follower_count || matchingInfluencer?.follower_count || 0
          };
          
          return {
            id: queueItem.id,
            user_id: queueItem.user_id,
            instagram_handle: queueItem.instagram_handle || matchingInfluencer?.instagram_handle,
            tiktok_handle: matchingInfluencer?.tiktok_handle || null,
            follower_count: queueItem.follower_count || matchingInfluencer?.follower_count || 0,
            status: queueItem.status || 'pending',
            created_at: queueItem.created_at,
            reviewed_at: queueItem.reviewed_at,
            notes: queueItem.notes,
            influencers: influencerData
          };
        })
      );

      console.log('Transformed verification queue:', transformedData.length, 'items');
      console.log('Full transformed data:', transformedData);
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
      debugLog('PROFILE APPROVE BUTTON CLICKED', { queueId, userId });
      console.log('=== APPROVE USER FUNCTION CALLED ===');
      console.log('Approving user:', { queueId, userId });

      // Update influencer verification status using admin function
      const { data: updateResult, error: influencerError } = await supabase
        .rpc('admin_update_influencer_verification', {
          target_user_id: userId,
          new_status: 'approved',
          is_verified_val: true,
          follows_viralist_val: true,
          reason_text: null
        });

      if (influencerError) {
        console.error('Influencer update error:', influencerError);
        debugLog('ERROR: Influencer update failed', influencerError);
        throw influencerError;
      }

      console.log('Influencer update result:', updateResult);

      // Update admin queue status
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          notes: 'Manually approved by admin'
        })
        .eq('user_id', userId);

      if (queueError) {
        console.error('Queue update error:', queueError);
        throw queueError;
      }

      // Send approval email
      try {
        console.log('Attempting to send profile approval email for user:', userId);
        debugLog('SENDING PROFILE APPROVAL EMAIL', { userId });

        const { data: emailResponse, error: emailError } = await supabase.functions.invoke('send-approval-email', {
          body: {
            type: 'profile_approved',
            influencerId: userId
          }
        });

        if (emailError) {
          console.error('Email sending failed:', emailError);
          debugLog('ERROR: Profile approval email failed', emailError);
          toast({
            title: "Email Warning",
            description: `Profile approved but email failed: ${emailError.message}`,
            variant: "destructive"
          });
        } else {
          console.log('Profile approval email sent successfully:', emailResponse);
          debugLog('SUCCESS: Profile approval email sent', emailResponse);
        }
      } catch (emailError: any) {
        console.error('Email function call failed:', emailError);
        debugLog('ERROR: Email function call failed', emailError);
        toast({
          title: "Email Error",
          description: `Profile approved but email system error: ${emailError.message}`,
          variant: "destructive"
        });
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

      // Update influencer verification status using admin function
      const { data: updateResult, error: influencerError } = await supabase
        .rpc('admin_update_influencer_verification', {
          target_user_id: userId,
          new_status: 'rejected',
          is_verified_val: false,
          follows_viralist_val: false,
          reason_text: 'Application rejected after manual review. Please ensure you follow @viralist.live and have at least 100 followers.'
        });

      if (influencerError) {
        console.error('Influencer update error:', influencerError);
        throw influencerError;
      }

      // Update admin queue status
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          notes: 'Rejected by admin'
        })
        .eq('user_id', userId);

      if (queueError) {
        console.error('Queue update error:', queueError);
        throw queueError;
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

      // Update influencer verification status using admin function
      const { data: updateResult, error: influencerError } = await supabase
        .rpc('admin_update_influencer_verification', {
          target_user_id: userId,
          new_status: 'rejected',
          is_verified_val: false,
          follows_viralist_val: false,
          reason_text: 'Account removed by administrator'
        });

      if (influencerError) {
        console.error('Influencer removal error:', influencerError);
        throw influencerError;
      }

      // Update admin queue status
      const { error: queueError } = await supabase
        .from('admin_verification_queue')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          notes: 'Account removed by administrator'
        })
        .eq('user_id', userId);

      if (queueError) {
        console.error('Queue update error:', queueError);
        throw queueError;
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
          <p className="text-sm text-gray-500 mt-2">Total applications: {verificationQueue.length}</p>
          {verificationQueue.length === 0 && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm">
                No applications found. New influencer signups should appear here automatically.
                <br />Check the browser console for detailed logs if you expect to see applications.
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
                    <p className="text-gray-500">No {activeTab} applications</p>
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
