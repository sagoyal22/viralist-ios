
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Clock, TrendingUp, MessageCircle, Heart, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ManualAnalyticsModal } from '@/components/analytics/ManualAnalyticsModal';

const PostMonitor = () => {
  const { submissionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [postMonitoring, setPostMonitoring] = useState<any>(null);
  const [taskSubmission, setTaskSubmission] = useState<any>(null);
  const [task, setTask] = useState<any>(null);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!submissionId || !user) return;

      try {
        // Get task submission with related data
        const { data: submissionData, error: submissionError } = await supabase
          .from('task_submissions')
          .select(`
            *,
            tasks (
              *,
              businesses (*)
            )
          `)
          .eq('id', submissionId)
          .eq('influencer_id', user.id)
          .single();

        if (submissionError) throw submissionError;
        
        setTaskSubmission(submissionData);
        setTask(submissionData.tasks);

        // Get post monitoring data
        const { data: monitoringData, error: monitoringError } = await supabase
          .from('post_monitoring')
          .select('*')
          .eq('submission_id', submissionId)
          .single();

        if (monitoringError) {
          console.error('No monitoring data found:', monitoringError);
        } else {
          setPostMonitoring(monitoringData);
        }

      } catch (error: any) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load post monitoring data",
          variant: "destructive"
        });
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [submissionId, user, navigate, toast]);

  const isExpired = postMonitoring && new Date() > new Date(postMonitoring.expires_at);
  const needsManualEntry = postMonitoring?.manual_entry_required && !postMonitoring?.manual_entry_completed && isExpired;

  const handleAnalyticsSuccess = () => {
    // Refresh the post monitoring data
    const fetchUpdatedData = async () => {
      const { data: monitoringData } = await supabase
        .from('post_monitoring')
        .select('*')
        .eq('submission_id', submissionId)
        .single();

      if (monitoringData) {
        setPostMonitoring(monitoringData);
      }
    };
    fetchUpdatedData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="flex items-center space-x-4 mb-8">
          <Button variant="ghost" onClick={() => navigate('/')} className="p-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-3xl font-bold text-gradient">Post Analytics</h1>
        </div>

        {/* Task Info */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{task?.title}</CardTitle>
                <CardDescription>
                  {task?.businesses?.business_name} • Submitted {new Date(taskSubmission?.submitted_at).toLocaleDateString()}
                </CardDescription>
              </div>
              <Badge variant={taskSubmission?.status === 'approved' ? 'default' : 'secondary'}>
                {taskSubmission?.status}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Analytics Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Post Performance</span>
            </CardTitle>
            <CardDescription>
              Analytics data for your submitted post
            </CardDescription>
          </CardHeader>
          <CardContent>
            {postMonitoring ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Heart className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-blue-800">Likes</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-900">
                      {postMonitoring.like_count || 0}
                    </p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <MessageCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-800">Comments</span>
                    </div>
                    <p className="text-2xl font-bold text-green-900">
                      {postMonitoring.comment_count || 0}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-gray-600" />
                    <span className="text-sm text-gray-700">
                      Tracking expires: {new Date(postMonitoring.expires_at).toLocaleString()}
                    </span>
                  </div>
                  <Badge variant={isExpired ? 'destructive' : 'default'}>
                    {isExpired ? 'Expired' : 'Active'}
                  </Badge>
                </div>

                {needsManualEntry && (
                  <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-medium text-amber-800">Action Required</h4>
                        <p className="text-sm text-amber-700 mt-1">
                          Please provide the current number of likes and comments on your post. 
                          This data is required for business analytics and reward approval.
                        </p>
                        <Button
                          onClick={() => setShowAnalyticsModal(true)}
                          className="mt-3"
                          size="sm"
                        >
                          Submit Analytics Data
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {postMonitoring.manual_entry_completed && (
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-green-800">Analytics data submitted successfully</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No analytics data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Post Link */}
        {taskSubmission?.proof_url && (
          <Card>
            <CardHeader>
              <CardTitle>Your Post</CardTitle>
            </CardHeader>
            <CardContent>
              <a
                href={taskSubmission.proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline break-all"
              >
                {taskSubmission.proof_url}
              </a>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Manual Analytics Modal */}
      {showAnalyticsModal && postMonitoring && (
        <ManualAnalyticsModal
          isOpen={showAnalyticsModal}
          onClose={() => setShowAnalyticsModal(false)}
          postMonitoring={postMonitoring}
          onSuccess={handleAnalyticsSuccess}
        />
      )}
    </div>
  );
};

export default PostMonitor;
