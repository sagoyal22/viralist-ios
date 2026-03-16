import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, ExternalLink, AlertTriangle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatRewardDisplay, getRewardAriaLabel } from '@/utils/rewardDisplay';
import { debugLog } from '@/utils/debugLogger';

const AdminSubmissions = () => {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      console.log('Fetching task submissions for admin dashboard...');
      
      // Use a more efficient approach: get submissions with influencer data in one query
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('task_submissions')
        .select(`
          *,
          tasks (
            title,
            description,
            reward,
            reward_description,
            platform,
            business_id,
            businesses (
              business_name,
              location
            )
          )
        `)
        .order('submitted_at', { ascending: false });

      if (submissionsError) {
        console.error('Error fetching submissions:', submissionsError);
        throw submissionsError;
      }

      if (submissionsData && submissionsData.length > 0) {
        // Get all unique influencer IDs
        const influencerIds = [...new Set(submissionsData.map(s => s.influencer_id))];
        console.log('Fetching influencer data for IDs:', influencerIds);
        
        // Fetch all influencer data in one query
        const { data: influencersData, error: influencersError } = await supabase
          .from('influencers')
          .select('*')
          .in('user_id', influencerIds);

        if (influencersError) {
          console.error('Error fetching influencers:', influencersError);
        }

        console.log('Fetched influencers data:', influencersData);

        // Create a map for quick lookup
        const influencersMap = new Map();
        if (influencersData) {
          influencersData.forEach(inf => {
            influencersMap.set(inf.user_id, inf);
            console.log(`Mapped influencer ${inf.user_id}: verified=${inf.is_verified}, status=${inf.verification_status}`);
          });
        }

        // Enrich submissions with influencer data
        const enrichedSubmissions = [];
        
        for (const submission of submissionsData) {
          console.log('Processing submission:', submission.id, 'with influencer_id:', submission.influencer_id);
          
          let influencerData = null;
          const influencerProfile = influencersMap.get(submission.influencer_id);

          if (influencerProfile) {
            console.log('VERIFICATION:', influencerProfile.verification_status, influencerProfile.is_verified);
            console.log('Found influencer profile with verification status:', influencerProfile.is_verified, influencerProfile.verification_status);
            influencerData = {
              full_name: influencerProfile.full_name,
              instagram_handle: influencerProfile.instagram_handle,
              tiktok_handle: influencerProfile.tiktok_handle,
              is_verified: influencerProfile.is_verified,
              verification_status: influencerProfile.verification_status,
              email: influencerProfile.email
            };
          } else {
            // Fallback: Try to ensure influencer profile exists using the function
            console.log('No influencer found in map, trying ensure_influencer_profile for:', submission.influencer_id);
            try {
              const { data: profileData, error: profileError } = await supabase
                .rpc('ensure_influencer_profile', { p_user_id: submission.influencer_id });

              if (!profileError && profileData) {
                console.log('Auto-created or found influencer profile:', profileData);
                const profile = profileData as any;
                influencerData = {
                  full_name: profile.full_name,
                  instagram_handle: profile.instagram_handle,
                  tiktok_handle: profile.tiktok_handle,
                  is_verified: profile.is_verified,
                  verification_status: profile.verification_status,
                  email: profile.email
                };
              }
            } catch (error) {
              console.log('Error with ensure_influencer_profile:', error);
            }

            // If that didn't work, try the fallback email function
            if (!influencerData) {
              try {
                const { data: userEmail, error: emailError } = await supabase
                  .rpc('get_user_email', { user_id: submission.influencer_id });

                if (!emailError && userEmail) {
                  console.log('Got user email from fallback:', userEmail);
                  influencerData = {
                    full_name: userEmail.split('@')[0] || 'User',
                    instagram_handle: 'Not provided',
                    tiktok_handle: null,
                    is_verified: false,
                    verification_status: 'pending',
                    email: userEmail
                  };
                }
              } catch (error) {
                console.log('Error with get_user_email:', error);
              }
            }

            // Final fallback if everything else fails
            if (!influencerData) {
              console.log('All methods failed, using minimal fallback');
              influencerData = {
                full_name: `User ${submission.influencer_id.slice(0, 8)}`,
                instagram_handle: 'Profile not found',
                tiktok_handle: null,
                is_verified: false,
                verification_status: 'pending',
                email: 'Email not available'
              };
            }
          }

          console.log('Final influencer data for submission:', submission.id, 'verification status:', influencerData.is_verified, influencerData.verification_status);
          console.log('Will show verified badge:', (influencerData.is_verified || influencerData.verification_status === 'approved'));

          enrichedSubmissions.push({
            ...submission,
            influencers: influencerData
          });
        }

        console.log('Successfully fetched', enrichedSubmissions.length, 'submissions');
        setSubmissions(enrichedSubmissions);
      } else {
        setSubmissions([]);
      }

    } catch (error: any) {
      console.error('Error in fetchSubmissions:', error);
      toast({
        title: "Error",
        description: "Failed to load task submissions: " + error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const approveSubmission = async (submissionId: string) => {
    try {
      console.log('=== APPROVE SUBMISSION FUNCTION CALLED ===');
      console.log('Approving submission:', submissionId);
      
      // Find the submission to get influencer and task details
      const submission = submissions.find(s => s.id === submissionId);
      if (!submission) {
        console.error('Submission not found for ID:', submissionId);
        throw new Error('Submission not found');
      }

      console.log('Found submission:', submission);

      const { error } = await supabase
        .from('task_submissions')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', submissionId);

      if (error) {
        console.error('Approval error details:', error);
        throw error;
      }

      // Send approval email (non-blocking)
      supabase.functions.invoke('send-approval-email', {
        body: {
          type: 'task_approved',
          influencerId: submission.influencer_id,
          taskId: submission.task_id
        }
      }).then(({ error: emailError }) => {
        if (emailError) console.error('Approval email failed (non-blocking):', emailError);
      });

      // Send reward SMS with voucher code (non-blocking)
      // Fetch the voucher code that was just created by the DB trigger
      supabase
        .from('vouchers')
        .select('code, task_title_snapshot, business_name_snapshot, tasks(reward_description)')
        .eq('task_id', submission.task_id)
        .eq('influencer_id', submission.influencer_id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
        .then(({ data: voucher }) => {
          if (voucher) {
            supabase.functions.invoke('send-reward-sms', {
              body: {
                submission_id: submissionId,
                influencer_id: submission.influencer_id,
                voucher_code: voucher.code,
                task_title: voucher.task_title_snapshot || submission.tasks?.title || 'your task',
                business_name: voucher.business_name_snapshot || submission.tasks?.businesses?.business_name || 'the business',
                reward_description: (voucher.tasks as any)?.reward_description || submission.tasks?.reward_description || 'your reward'
              }
            }).then(({ error: smsError }) => {
              if (smsError) console.error('Reward SMS failed (non-blocking):', smsError);
              else console.log('Reward SMS sent for submission:', submissionId);
            });
          }
        });

      toast({
        title: "Submission Approved",
        description: "The task submission has been approved.",
      });

      // Refresh the submissions list
      await fetchSubmissions();
    } catch (error: any) {
      console.error('Approval error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const rejectSubmission = async (submissionId: string) => {
    try {
      console.log('Rejecting submission:', submissionId);
      
      const { error } = await supabase
        .from('task_submissions')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', submissionId);

      if (error) {
        console.error('Rejection error details:', error);
        throw error;
      }

      toast({
        title: "Submission Rejected",
        description: "The task submission has been rejected.",
      });

      // Refresh the submissions list
      await fetchSubmissions();
    } catch (error: any) {
      console.error('Rejection error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const filteredSubmissions = submissions.filter(submission => {
    if (activeTab === 'pending') return submission.status === 'pending';
    if (activeTab === 'approved') return submission.status === 'approved';
    if (activeTab === 'rejected') return submission.status === 'rejected';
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
          <h1 className="text-3xl font-bold text-gradient mb-2">Task Submissions</h1>
          <p className="text-gray-600">Review and approve influencer task submissions</p>
          <p className="text-sm text-gray-500 mt-2">Total submissions found: {submissions.length}</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">Pending ({submissions.filter(item => item.status === 'pending').length})</TabsTrigger>
            <TabsTrigger value="approved">Approved ({submissions.filter(item => item.status === 'approved').length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({submissions.filter(item => item.status === 'rejected').length})</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            <div className="space-y-4">
              {filteredSubmissions.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-gray-500">No {activeTab} submissions</p>
                    {activeTab === 'pending' && (
                      <p className="text-sm text-gray-400 mt-2">
                        New task submissions will appear here for review
                      </p>
                    )}
                  </CardContent>
                </Card>
              ) : (
                filteredSubmissions.map((submission) => (
                  <Card key={submission.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center space-x-3">
                          <span>{submission.tasks?.title || 'Unknown Task'}</span>
                          <Badge variant={submission.status === 'pending' ? 'secondary' : 
                                       submission.status === 'approved' ? 'default' : 'destructive'}>
                            {submission.status === 'pending' && <Clock className="w-4 h-4 mr-1" />}
                            {submission.status === 'approved' && <CheckCircle className="w-4 h-4 mr-1" />}
                            {submission.status === 'rejected' && <XCircle className="w-4 h-4 mr-1" />}
                            {submission.status}
                          </Badge>
                          {/* Show verification badge - only for verified users */}
                          {(submission.influencers?.is_verified || submission.influencers?.verification_status === 'approved') && (
                            <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Verified Influencer
                            </Badge>
                          )}
                        </CardTitle>
                        <div className="text-sm text-gray-500">
                          {new Date(submission.submitted_at).toLocaleDateString()}
                        </div>
                      </div>
                      <CardDescription>
                        <div className="space-y-1">
                          <div>
                            <strong>Influencer:</strong> {submission.influencers?.full_name || 'Unknown User'}
                          </div>
                          {submission.influencers?.instagram_handle && submission.influencers.instagram_handle !== 'Not provided' && submission.influencers.instagram_handle !== 'Profile not found' && (
                            <div className="text-sm text-gray-500">
                              <strong>Instagram:</strong> @{submission.influencers.instagram_handle}
                            </div>
                          )}
                          <div className="text-sm text-gray-500">
                            <strong>TikTok:</strong> {submission.influencers?.tiktok_handle ? `@${submission.influencers.tiktok_handle}` : 'No TikTok account'}
                          </div>
                          {submission.influencers?.email && (
                            <div className="text-sm text-gray-500">
                              <strong>Email:</strong> {submission.influencers.email}
                            </div>
                          )}
                          <div>
                            <strong>Business:</strong> {submission.tasks?.businesses?.business_name || 'Unknown Business'}
                          </div>
                          <div>
                            <strong>Platform:</strong> {submission.tasks?.platform}
                          </div>
          <div>
            <strong>Reward:</strong> <span aria-label={getRewardAriaLabel(submission.tasks)}>{formatRewardDisplay(submission.tasks)}</span>
          </div>
                          <div className="text-xs text-gray-400 mt-2">
                            User ID: {submission.influencer_id}
                          </div>
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {submission.proof_url && (
                          <div>
                            <span className="font-medium">Proof URL:</span>
                            <a 
                              href={submission.proof_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="ml-2 text-blue-600 hover:text-blue-800 inline-flex items-center"
                            >
                              View Submission <ExternalLink className="w-4 h-4 ml-1" />
                            </a>
                          </div>
                        )}
                        
                        {submission.tips_comments && (
                          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">📝 Note from Influencer</p>
                            <p className="text-sm text-blue-900">{submission.tips_comments}</p>
                          </div>
                        )}
                        
                        {submission.status === 'pending' && (
                          <div className="flex space-x-2">
                            <Button
                              onClick={() => {
                                debugLog('APPROVE BUTTON CLICKED', { submissionId: submission.id, email: submission.influencers?.email });
                                console.log('APPROVE BUTTON CLICKED for submission:', submission.id);
                                approveSubmission(submission.id);
                              }}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => rejectSubmission(submission.id)}
                              variant="destructive"
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </Button>
                          </div>
                        )}
                        
                        {submission.reviewed_at && (
                          <div className="text-sm text-gray-500">
                            Reviewed: {new Date(submission.reviewed_at).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminSubmissions;
