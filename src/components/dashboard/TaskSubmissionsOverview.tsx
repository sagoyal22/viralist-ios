import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Clock, CheckCircle, ExternalLink, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatRewardDisplay, getRewardAriaLabel } from '@/utils/rewardDisplay';

interface TaskSubmissionsOverviewProps {
  businessId: string;
}

export const TaskSubmissionsOverview = ({ businessId }: TaskSubmissionsOverviewProps) => {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const { toast } = useToast();

  const fetchSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('task_submissions')
        .select(`
          *,
          tasks!inner (
            title,
            reward,
            reward_description,
            platform,
            business_id
          )
        `)
        .eq('tasks.business_id', businessId)
        .order('submitted_at', { ascending: false });

      if (error) throw error;

      // Enrich with influencer data
      const enrichedSubmissions = await Promise.all(
        (data || []).map(async (submission) => {
          let influencerData = null;
          
          // Try to get influencer data
          const { data: influencer } = await supabase
            .from('influencers')
            .select('full_name, instagram_handle, email')
            .eq('user_id', submission.influencer_id)
            .single();

          if (influencer) {
            influencerData = influencer;
          } else {
            // Fallback: Try to get email from auth
            try {
              const { data: userEmail } = await supabase
                .rpc('get_user_email', { user_id: submission.influencer_id });
              
              if (userEmail) {
                influencerData = {
                  full_name: userEmail.split('@')[0] || 'User',
                  instagram_handle: 'Not provided',
                  email: userEmail
                };
              }
            } catch (error) {
              console.log('Could not fetch user email:', error);
            }
          }

          // Final fallback
          if (!influencerData) {
            influencerData = {
              full_name: `User ${submission.influencer_id.slice(0, 8)}`,
              instagram_handle: 'Profile not found',
              email: 'Email not available'
            };
          }

          return {
            ...submission,
            influencer: influencerData
          };
        })
      );

      setSubmissions(enrichedSubmissions);
    } catch (error: any) {
      console.error('Error fetching submissions:', error);
      toast({
        title: "Error",
        description: "Failed to load task submissions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [businessId]);

  const filteredSubmissions = submissions.filter(submission => {
    if (activeTab === 'pending') {
      return submission.status === 'pending';
    }
    if (activeTab === 'approved') {
      // Show approved submissions from today
      const today = new Date().toDateString();
      const reviewedDate = submission.reviewed_at ? new Date(submission.reviewed_at).toDateString() : null;
      return submission.status === 'approved' && reviewedDate === today;
    }
    return false;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Campaign Submissions Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Campaign Submissions Overview</CardTitle>
        <CardDescription>Monitor campaign submissions for your business</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending">
              Pending ({submissions.filter(s => s.status === 'pending').length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved Today ({submissions.filter(s => {
                const today = new Date().toDateString();
                const reviewedDate = s.reviewed_at ? new Date(s.reviewed_at).toDateString() : null;
                return s.status === 'approved' && reviewedDate === today;
              }).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            <div className="space-y-4">
              {filteredSubmissions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {activeTab === 'pending' ? (
                    <>
                      <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No pending submissions</p>
                      <p className="text-sm mt-2">New submissions will appear here for admin review</p>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No approved submissions today</p>
                      <p className="text-sm mt-2">Approved submissions from today will appear here</p>
                    </>
                  )}
                </div>
              ) : (
                filteredSubmissions.map((submission) => (
                  <Card key={submission.id} className="border-l-4 border-l-primary/20">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{submission.tasks?.title || 'Unknown Campaign'}</CardTitle>
                        <Badge variant={submission.status === 'pending' ? 'secondary' : 'default'}>
                          {submission.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                          {submission.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                          {submission.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Influencer:</span>
                          <div className="mt-1">
                            <div className="font-medium">
                              {submission.influencer?.instagram_handle && 
                               submission.influencer.instagram_handle !== 'Not provided' && 
                               submission.influencer.instagram_handle !== 'Profile not found' 
                                ? `@${submission.influencer.instagram_handle}`
                                : submission.influencer?.full_name || 'Unknown User'
                              }
                            </div>
                            {submission.influencer?.full_name && 
                             submission.influencer?.instagram_handle && 
                             submission.influencer.instagram_handle !== 'Not provided' && 
                             submission.influencer.instagram_handle !== 'Profile not found' && (
                              <div className="text-gray-600">{submission.influencer.full_name}</div>
                            )}
                            {submission.influencer?.email && submission.influencer.email !== 'Email not available' && (
                              <div className="text-gray-500">{submission.influencer.email}</div>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <span className="font-medium text-gray-700">Platform:</span>
                          <div className="mt-1 capitalize">{submission.tasks?.platform}</div>
                        </div>
                        
                        <div>
                          <span className="font-medium text-gray-700">Reward:</span>
                          <div className="mt-1">
                            <span 
                              aria-label={getRewardAriaLabel(submission.tasks)}
                            >
                              {formatRewardDisplay(submission.tasks)}
                            </span>
                          </div>
                        </div>
                        
                        <div>
                          <span className="font-medium text-gray-700">Submitted:</span>
                          <div className="mt-1">{new Date(submission.submitted_at).toLocaleDateString()}</div>
                        </div>
                      </div>

                      {submission.proof_url && (
                        <div className="pt-2">
                          <span className="font-medium text-gray-700">Proof:</span>
                          <div className="mt-1">
                            <a 
                              href={submission.proof_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>View Submission</span>
                            </a>
                          </div>
                        </div>
                      )}

                      {submission.tips_comments && (
                        <div className="pt-2">
                          <span className="font-medium text-gray-700">Comments:</span>
                          <div className="mt-1 text-gray-600">{submission.tips_comments}</div>
                        </div>
                      )}

                      {submission.reviewed_at && submission.status === 'approved' && (
                        <div className="pt-2 text-sm text-gray-500">
                          Approved: {new Date(submission.reviewed_at).toLocaleString()}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};