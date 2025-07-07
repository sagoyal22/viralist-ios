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
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      console.log('=== DEBUGGING ADMIN SUBMISSIONS ===');
      
      // Step 1: Check if we can access task_submissions at all
      console.log('Step 1: Testing basic task_submissions access...');
      const { data: basicTest, error: basicError } = await supabase
        .from('task_submissions')
        .select('*')
        .limit(5);
      
      console.log('Basic task_submissions query result:', { data: basicTest, error: basicError });
      
      // Step 2: Check current user and admin status
      const { data: { user } } = await supabase.auth.getUser();
      console.log('Current admin user:', user?.id, user?.email);
      
      // Step 3: Check admin_users table
      const { data: adminCheck, error: adminError } = await supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', user?.id);
      
      console.log('Admin user check:', { data: adminCheck, error: adminError });
      
      // Step 4: Try the full query with detailed logging
      console.log('Step 4: Attempting full query...');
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

      console.log('Full query result:', { 
        dataLength: submissionsData?.length || 0, 
        data: submissionsData, 
        error: submissionsError 
      });

      if (submissionsError) {
        console.error('Full query error details:', submissionsError);
        setDebugInfo({
          basicTest,
          basicError,
          adminCheck,
          adminError,
          submissionsError,
          user: user?.id
        });
        throw submissionsError;
      }

      // Step 5: Process submissions if we have any
      if (submissionsData && submissionsData.length > 0) {
        console.log('Processing', submissionsData.length, 'submissions...');
        
        const enrichedSubmissions = [];
        
        for (const submission of submissionsData) {
          console.log('Processing submission:', submission.id, 'for influencer:', submission.influencer_id);
          
          // Try to get influencer data
          const { data: influencerData, error: influencerError } = await supabase
            .from('influencers')
            .select('full_name, instagram_handle, is_verified, verification_status, email')
            .eq('user_id', submission.influencer_id)
            .maybeSingle();

          let influencerInfo;
          
          if (influencerError || !influencerData) {
            console.log('No influencer data found, using fallback for user:', submission.influencer_id);
            influencerInfo = {
              full_name: 'Unknown User',
              instagram_handle: 'unknown',
              is_verified: false,
              verification_status: 'pending',
              email: 'unknown@email.com'
            };
          } else {
            influencerInfo = influencerData;
          }

          enrichedSubmissions.push({
            ...submission,
            influencer_info: influencerInfo
          });
        }

        console.log('Final enriched submissions:', enrichedSubmissions);
        setSubmissions(enrichedSubmissions);
      } else {
        console.log('No submissions found');
        setSubmissions([]);
      }

      setDebugInfo({
        basicTestCount: basicTest?.length || 0,
        adminStatus: adminCheck?.length > 0,
        submissionsCount: submissionsData?.length || 0,
        user: user?.id
      });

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

      if (error) throw error;

      toast({
        title: "Submission Approved",
        description: "The task submission has been approved.",
      });

      fetchSubmissions();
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

      if (error) throw error;

      toast({
        title: "Submission Rejected",
        description: "The task submission has been rejected.",
      });

      fetchSubmissions();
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
          
          {/* Debug Info Panel */}
          {debugInfo && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
              <h4 className="font-semibold text-yellow-800 mb-2">Debug Information:</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Basic task_submissions access: {debugInfo.basicTestCount} rows found</li>
                <li>• Admin status: {debugInfo.adminStatus ? 'Verified admin' : 'Not an admin'}</li>
                <li>• Current user ID: {debugInfo.user}</li>
                <li>• Submissions query result: {debugInfo.submissionsCount} rows</li>
              </ul>
            </div>
          )}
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
                          {!submission.influencer_info?.is_verified && (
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
                        By: {submission.influencer_info?.full_name} (@{submission.influencer_info?.instagram_handle})
                        <br />
                        Business: {submission.tasks?.businesses?.business_name || 'Unknown Business'}
                        <br />
                        Platform: {submission.tasks?.platform}
                        <br />
                        Reward: ${submission.tasks?.reward}
                        {!submission.influencer_info?.is_verified && (
                          <span className="text-orange-600 font-medium"> • From unverified influencer</span>
                        )}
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
