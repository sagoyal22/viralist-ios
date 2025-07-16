import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserType } from '@/hooks/useUserType';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SubmissionDetailModal } from '@/components/submissions/SubmissionDetailModal';
import { 
  User, 
  Mail, 
  Instagram, 
  Calendar, 
  Users, 
  Shield,
  AlertCircle,
  CheckCircle,
  Clock,
  ExternalLink,
  Trophy,
  Info
} from 'lucide-react';

interface TaskSubmission {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
  proof_url: string;
  tips_comments?: string;
  tasks: {
    title: string;
    reward: number;
    platform: string;
    businesses: {
      business_name: string;
    };
  };
}

const Profile = () => {
  const { user } = useAuth();
  const { userType, influencerData, businessData, loading: userTypeLoading } = useUserType();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [resubmitting, setResubmitting] = useState(false);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!userTypeLoading && userType === 'business' && businessData) {
      navigate(`/business/${businessData.id}/dashboard`);
      return;
    }
  }, [user, userType, businessData, userTypeLoading, navigate]);

  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!user) return;

      try {
        console.log('Fetching user submissions for:', user.id);
        
        const { data, error } = await supabase
          .from('task_submissions')
          .select(`
            *,
            tasks (
              title,
              reward,
              platform,
              description,
              businesses (
                business_name,
                location,
                logo_url
              )
            )
          `)
          .eq('influencer_id', user.id)
          .order('submitted_at', { ascending: false });

        if (error) {
          console.error('Error fetching submissions:', error);
          throw error;
        }

        console.log('Fetched submissions:', data);
        setSubmissions(data || []);

        // Check for newly approved submissions (only show modal if reviewed recently, not submitted recently)
        const newlyApproved = data?.filter(s => 
          s.status === 'approved' && 
          s.reviewed_at &&
          new Date(s.reviewed_at).getTime() > Date.now() - 24 * 60 * 60 * 1000
        );

        if (newlyApproved && newlyApproved.length > 0) {
          setShowApprovalModal(true);
        }

      } catch (error: any) {
        console.error('Error fetching submissions:', error);
        toast({
          title: "Error",
          description: "Failed to load your submissions",
          variant: "destructive"
        });
      } finally {
        setLoadingSubmissions(false);
      }
    };

    fetchSubmissions();
  }, [user, toast]);

  const handleResubmitVerification = async () => {
    if (!influencerData) return;

    setResubmitting(true);
    try {
      // Add to admin verification queue
      const { error } = await supabase
        .from('admin_verification_queue')
        .insert({
          user_id: user!.id,
          instagram_handle: influencerData.instagram_handle,
          follower_count: influencerData.follower_count,
          status: 'pending'
        });

      if (error) throw error;

      // Update influencer status
      await supabase
        .from('influencers')
        .update({
          verification_status: 'pending',
          pending_reason: null
        })
        .eq('user_id', user!.id);

      toast({
        title: "Verification Resubmitted",
        description: "Your verification has been resubmitted for admin review.",
      });

      // Refresh page data
      window.location.reload();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setResubmitting(false);
    }
  };

  const handleSubmissionClick = (submission: any) => {
    setSelectedSubmission(submission);
    setShowDetailModal(true);
  };

  const isToday = (dateString: string) => {
    const today = new Date();
    const submissionDate = new Date(dateString);
    return today.toDateString() === submissionDate.toDateString();
  };

  if (userTypeLoading) {
    return <LoadingSpinner />;
  }

  if (userType !== 'influencer' || !influencerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
            <p className="text-gray-600 mb-6">Unable to load your profile information.</p>
            <Button onClick={() => navigate('/businesses')}>Go to Businesses</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Shield className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const pendingSubmissions = submissions.filter(s => s.status === 'pending');
  const approvedSubmissions = submissions.filter(s => s.status === 'approved' && isToday(s.submitted_at));

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      {/* Approval Success Modal */}
      {showApprovalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="text-center pt-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-gradient">Task Approved! 🎉</h2>
              <p className="text-gray-600 mb-6">Your task has been approved! Great work!</p>
              <div className="space-y-2">
                <Button 
                  onClick={() => setShowApprovalModal(false)}
                  className="w-full bg-gradient-primary hover:opacity-90"
                >
                  View My Rewards
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowApprovalModal(false)}
                  className="w-full"
                >
                  Continue
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Submission Detail Modal */}
      <SubmissionDetailModal
        submission={selectedSubmission}
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
      />

      <div className="max-w-6xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gradient">My Profile</h1>
            <p className="text-gray-600">Manage your influencer account</p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/businesses')}
          >
            Back to Businesses
          </Button>
        </div>

        {/* Verification Status Banner */}
        {influencerData.verification_status !== 'approved' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-yellow-800 font-medium">Limited Access</p>
                <p className="text-yellow-700 text-sm">
                  Some features are restricted until your account is verified.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Profile Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <span>Profile Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-medium">{influencerData.full_name || 'Not provided'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{influencerData.email || user?.email}</p>
                </div>
              </div>

              {influencerData.instagram_handle && (
                <div className="flex items-center space-x-3">
                  <Instagram className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Instagram Handle</p>
                    <p className="font-medium">@{influencerData.instagram_handle}</p>
                  </div>
                </div>
              )}

              {influencerData.tiktok_handle && (
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 text-gray-500">📱</div>
                  <div>
                    <p className="text-sm text-gray-500">TikTok Handle</p>
                    <p className="font-medium">@{influencerData.tiktok_handle}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <Users className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Follower Count</p>
                  <p className="font-medium">{influencerData.follower_count?.toLocaleString() || 0}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Member Since</p>
                  <p className="font-medium">
                    {new Date(influencerData.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Verification Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Verification Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Current Status</span>
                <Badge className={`${getStatusColor(influencerData.verification_status)} flex items-center space-x-1`}>
                  {getStatusIcon(influencerData.verification_status)}
                  <span className="capitalize">{influencerData.verification_status}</span>
                </Badge>
              </div>

              {influencerData.pending_reason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-800 text-sm">
                    <strong>Reason:</strong> {influencerData.pending_reason}
                  </p>
                </div>
              )}

              {influencerData.verification_status === 'rejected' && (
                <Button
                  onClick={handleResubmitVerification}
                  disabled={resubmitting}
                  className="w-full"
                >
                  {resubmitting ? 'Resubmitting...' : 'Re-Submit for Verification'}
                </Button>
              )}

              {influencerData.verification_status === 'approved' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-green-800 text-sm">
                    ✅ Your account is verified! You have full access to all features.
                  </p>
                </div>
              )}

              {influencerData.verification_status === 'pending' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-blue-800 text-sm">
                    ⏳ Your verification is under review. We'll notify you once it's processed.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* My Submissions Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="w-5 h-5" />
              <span>My Submissions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingSubmissions ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto"></div>
              </div>
            ) : (
              <Tabs defaultValue="pending" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="pending">
                    Pending ({pendingSubmissions.length})
                  </TabsTrigger>
                  <TabsTrigger value="approved">
                    Approved Today ({approvedSubmissions.length})
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="pending" className="space-y-4 mt-6">
                  {pendingSubmissions.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No pending submissions</p>
                      <p className="text-sm mt-2">Complete a task to see it here!</p>
                    </div>
                  ) : (
                    pendingSubmissions.map((submission) => (
                      <Card 
                        key={submission.id} 
                        className="border-l-4 border-l-yellow-400 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleSubmissionClick(submission)}
                      >
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold">{submission.tasks.title}</h4>
                              <p className="text-sm text-gray-600">{submission.tasks.businesses.business_name}</p>
                            </div>
                            <Badge className="bg-yellow-100 text-yellow-800 flex items-center space-x-1">
                              <Clock className="w-3 h-3" />
                              <span>Pending</span>
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <span>Submitted: {new Date(submission.submitted_at).toLocaleDateString()}</span>
                            <span className="font-medium">${submission.tasks.reward}</span>
                          </div>
                          <div className="mt-2 text-xs text-blue-600 flex items-center space-x-1">
                            <Info className="w-3 h-3" />
                            <span>Click to view details</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>
                
                <TabsContent value="approved" className="space-y-4 mt-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <p className="text-blue-800 text-sm flex items-center space-x-2">
                      <Info className="w-4 h-4" />
                      <span>Only tasks approved today are shown here</span>
                    </p>
                  </div>
                  
                  {approvedSubmissions.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No tasks approved today</p>
                      <p className="text-sm mt-2">Approved tasks will appear here!</p>
                    </div>
                  ) : (
                    approvedSubmissions.map((submission) => (
                      <Card 
                        key={submission.id} 
                        className="border-l-4 border-l-green-400 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleSubmissionClick(submission)}
                      >
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold">{submission.tasks.title}</h4>
                              <p className="text-sm text-gray-600">{submission.tasks.businesses.business_name}</p>
                            </div>
                            <Badge className="bg-green-100 text-green-800 flex items-center space-x-1">
                              <CheckCircle className="w-3 h-3" />
                              <span>Approved</span>
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-500">
                              <span>Completed: {new Date(submission.submitted_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className="font-medium text-green-600">${submission.tasks.reward}</span>
                              {submission.proof_url && (
                                <a
                                  href={submission.proof_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  View Post <ExternalLink className="w-3 h-3 ml-1" />
                                </a>
                              )}
                            </div>
                          </div>
                          <div className="mt-2 text-xs text-blue-600 flex items-center space-x-1">
                            <Info className="w-3 h-3" />
                            <span>Click to view details</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
