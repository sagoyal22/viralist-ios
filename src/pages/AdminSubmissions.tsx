import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, ExternalLink, AlertTriangle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
      
      // First get the submissions
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('task_submissions')
        .select(`
          *,
          tasks (
            title,
            description,
            reward,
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
        // Now get influencer data for each submission
        const enrichedSubmissions = [];
        
        for (const submission of submissionsData) {
          console.log('Processing submission:', submission.id, 'with influencer_id:', submission.influencer_id);
          
          // First try to get influencer data by matching user_id with influencer_id
          let { data: influencerData } = await supabase
            .from('influencers')
            .select('full_name, instagram_handle, is_verified, verification_status, email')
            .eq('user_id', submission.influencer_id)
            .maybeSingle();

          console.log('Found influencer data by user_id:', influencerData);

          // If no data found by user_id, try to get by id (in case influencer_id is the influencer record id)
          if (!influencerData) {
            console.log('No influencer found by user_id, trying by influencer id...');
            const { data: influencerByIdData } = await supabase
              .from('influencers')
              .select('full_name, instagram_handle, is_verified, verification_status, email')
              .eq('id', submission.influencer_id)
              .maybeSingle();
            
            console.log('Found influencer data by id:', influencerByIdData);
            influencerData = influencerByIdData;
          }

          // If still no data, try to get auth user data from user_accounts table
          if (!influencerData) {
            console.log('No influencer found, trying user_accounts table...');
            const { data: userAccountData } = await supabase
              .from('user_accounts')
              .select('email, instagram_handle')
              .eq('user_id', submission.influencer_id)
              .maybeSingle();
            
            console.log('Found user account data:', userAccountData);
            
            if (userAccountData) {
              influencerData = {
                full_name: userAccountData.email?.split('@')[0] || 'User',
                instagram_handle: userAccountData.instagram_handle || 'unknown',
                is_verified: false,
                verification_status: 'pending',
                email: userAccountData.email
              };
            }
          }

          // Final fallback: Try to get email from auth metadata (this requires admin privileges)
          if (!influencerData) {
            console.log('Still no data found, checking if user exists in any table...');
            
            // Let's also check if there are ANY records for this user_id across tables
            const { data: allInfluencers } = await supabase
              .from('influencers')
              .select('user_id, full_name, email, instagram_handle')
              .limit(5);
            
            const { data: allUserAccounts } = await supabase
              .from('user_accounts')
              .select('user_id, email, instagram_handle')
              .limit(5);
            
            console.log('Sample influencers data:', allInfluencers);
            console.log('Sample user accounts data:', allUserAccounts);
            console.log('Looking for user_id:', submission.influencer_id);
            
            // Create a minimal fallback entry
            influencerData = {
              full_name: `User ${submission.influencer_id.slice(0, 8)}`,
              instagram_handle: 'Not found',
              is_verified: false,
              verification_status: 'pending',
              email: 'Not found'
            };
          }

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
      console.log('Approving submission:', submissionId);
      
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
                          {!submission.influencers?.is_verified && (
                            <Badge variant="outline" className="text-orange-600 border-orange-300">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Unverified User
                            </Badge>
                          )}
                        </CardTitle>
                        <div className="text-sm text-gray-500">
                          {new Date(submission.submitted_at).toLocaleDateString()}
                        </div>
                      </div>
                      <CardDescription>
                        By: {submission.influencers?.full_name || 'Unknown User'} (@{submission.influencers?.instagram_handle || 'unknown'})
                        {submission.influencers?.email && (
                          <span className="text-sm text-gray-500"> • {submission.influencers.email}</span>
                        )}
                        <br />
                        Business: {submission.tasks?.businesses?.business_name || 'Unknown Business'}
                        <br />
                        Platform: {submission.tasks?.platform}
                        <br />
                        Reward: ${submission.tasks?.reward}
                        {!submission.influencers?.is_verified && (
                          <span className="text-orange-600 font-medium"> • From unverified influencer</span>
                        )}
                        <br />
                        <span className="text-xs text-gray-400">User ID: {submission.influencer_id}</span>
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
                          <div>
                            <span className="font-medium">Comments:</span>
                            <p className="mt-1 text-gray-600">{submission.tips_comments}</p>
                          </div>
                        )}
                        
                        {submission.status === 'pending' && (
                          <div className="flex space-x-2">
                            <Button
                              onClick={() => approveSubmission(submission.id)}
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
