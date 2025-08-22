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
import { formatRewardDisplay, getRewardAriaLabel } from '@/utils/rewardDisplay';

interface TaskSubmission {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
  proof_url: string;
  tips_comments?: string;
  tasks: {
    title: string;
    reward: number;
    reward_description?: string;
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
              reward_description,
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
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <Card className="w-full max-w-md text-center rounded-2xl shadow-xl border-0">
          <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-r from-red-400 to-pink-400 rounded-full flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">Profile Not Found</h2>
            <p className="text-gray-600 mb-6">Unable to load your profile information.</p>
            <Button 
              onClick={() => navigate('/businesses')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 rounded-full font-medium transition-all duration-200 hover:scale-105"
            >
              Go to Businesses
            </Button>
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
    <div className="min-h-screen bg-white">
      {/* Approval Success Modal */}
      {showApprovalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md rounded-2xl shadow-xl">
            <CardContent className="text-center pt-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Task Approved! 🎉</h2>
              <p className="text-gray-600 mb-6">Your task has been approved! Great work!</p>
              <div className="space-y-2">
                <Button 
                  onClick={() => {
                    setShowApprovalModal(false);
                    navigate('/rewards');
                  }}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                >
                  View My Rewards
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowApprovalModal(false)}
                  className="w-full border-gray-200 hover:bg-gray-50"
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

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-12 gap-4">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bricolage font-bold mb-2 text-black">
              My Profile
            </h1>
            <p className="text-base sm:text-lg font-sans text-black">Manage your influencer account</p>
          </div>
          <Button
            onClick={() => navigate('/businesses')}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 rounded-full font-medium transition-all duration-200 hover:scale-105"
          >
            Back to Businesses
          </Button>
        </div>

        {/* Verification Status Banner */}
        {influencerData.verification_status !== 'approved' && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl p-6 mb-8 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-gray-800 font-semibold">Limited Access</p>
                <p className="text-gray-600 text-sm">
                  Some features are restricted until your account is verified.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Profile Information */}
          <Card className="rounded-2xl shadow-lg border border-black/5 overflow-hidden group hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-[#F2F3F5] border-b border-black/5 pb-4 pl-4">
              <CardTitle className="flex items-center text-xl font-bricolage font-semibold text-black">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mr-3">
                  <User className="w-4 h-4 text-white" />
                </div>
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-sans text-black font-medium">Full Name</p>
                  <p className="font-semibold font-sans text-black">{influencerData.full_name || 'Not provided'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-sans text-black font-medium">Email</p>
                  <p className="font-semibold font-sans text-black">{influencerData.email || user?.email}</p>
                </div>
              </div>

              {influencerData.instagram_handle && (
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 flex items-center justify-center">
                    <Instagram className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-sans text-black font-medium">Instagram Handle</p>
                    <p className="font-semibold font-sans text-black">@{influencerData.instagram_handle}</p>
                  </div>
                </div>
              )}

              {influencerData.tiktok_handle && (
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-gray-600 to-gray-800 flex items-center justify-center">
                    <span className="text-white text-sm">📱</span>
                  </div>
                  <div>
                    <p className="text-sm font-sans text-black font-medium">TikTok Handle</p>
                    <p className="font-semibold font-sans text-black">@{influencerData.tiktok_handle}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-400 to-emerald-400 flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-sans text-black font-medium">Follower Count</p>
                  <p className="font-semibold font-sans text-black">{influencerData.follower_count?.toLocaleString() || 0}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-400 to-yellow-400 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-sans text-black font-medium">Member Since</p>
                  <p className="font-semibold font-sans text-black">
                    {new Date(influencerData.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Verification Status */}
          <Card className="rounded-2xl shadow-lg border border-black/5 overflow-hidden group hover:shadow-xl transition-all duration-300">
            <CardHeader className="bg-[#F2F3F5] border-b border-black/5 pb-4 pl-4">
              <CardTitle className="flex items-center text-xl font-bricolage font-semibold text-black">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mr-3">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                Verification Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-sans text-black font-medium">Current Status</span>
                <Badge className={`${getStatusColor(influencerData.verification_status)} flex items-center space-x-1 px-3 py-1 rounded-full`}>
                  {getStatusIcon(influencerData.verification_status)}
                  <span className="capitalize font-medium">{influencerData.verification_status}</span>
                </Badge>
              </div>

              {influencerData.pending_reason && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-800 text-sm font-sans">
                    <strong>Reason:</strong> {influencerData.pending_reason}
                  </p>
                </div>
              )}

              {influencerData.verification_status === 'rejected' && (
                <Button
                  onClick={handleResubmitVerification}
                  disabled={resubmitting}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full py-3 font-medium transition-all duration-200 hover:scale-105"
                >
                  {resubmitting ? 'Resubmitting...' : 'Re-Submit for Verification'}
                </Button>
              )}

              {influencerData.verification_status === 'approved' && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-green-800 text-sm font-sans font-medium">
                    ✅ Your account is verified! You have full access to all features.
                  </p>
                </div>
              )}

              {influencerData.verification_status === 'pending' && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-blue-800 text-sm font-sans font-medium">
                    ⏳ Your verification is under review. We'll notify you once it's processed.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* My Submissions Section */}
        <Card className="mt-8 rounded-2xl shadow-lg border border-black/5 overflow-hidden">
          <CardHeader className="bg-[#F2F3F5] border-b-2 border-[#E5E7EB] pb-4 mb-5 pl-4">
            <CardTitle className="flex items-center text-xl font-bricolage font-bold text-black">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center mr-3">
                <Trophy className="w-4 h-4 text-white" />
              </div>
              My Submissions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {loadingSubmissions ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-500 mx-auto"></div>
                <p className="font-sans text-black mt-4">Loading submissions...</p>
              </div>
            ) : (
              <Tabs defaultValue="pending" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-gray-100 rounded-full p-1">
                  <TabsTrigger 
                    value="pending"
                    className="rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white font-medium"
                  >
                    Pending ({pendingSubmissions.length})
                  </TabsTrigger>
                  <TabsTrigger 
                    value="approved"
                    className="rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white font-medium"
                  >
                    Approved Today ({approvedSubmissions.length})
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="pending" className="space-y-6 mt-8">
                  {pendingSubmissions.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                        <Clock className="w-10 h-10 text-purple-400" />
                      </div>
                      <p className="text-lg font-medium font-sans text-black">No pending submissions</p>
                      <p className="text-sm mt-2 font-sans text-black">Complete a task to see it here!</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {pendingSubmissions.map((submission) => (
                        <Card 
                          key={submission.id} 
                          className="rounded-2xl shadow-sm border border-black/5 bg-white cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] border-l-4 border-l-yellow-400"
                          onClick={() => handleSubmissionClick(submission)}
                        >
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <h4 className="font-bold text-lg font-sans text-black mb-1">{submission.tasks.title}</h4>
                                <p className="font-sans text-black font-medium">{submission.tasks.businesses.business_name}</p>
                                <p className="text-sm font-sans text-black mt-1">Submitted: {new Date(submission.submitted_at).toLocaleDateString()}</p>
                              </div>
                              <div className="flex flex-col items-end space-y-2">
                                <Badge className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full font-medium flex items-center space-x-1">
                                  <Clock className="w-3 h-3" />
                                  <span>Pending</span>
                                </Badge>
                                <span 
                                  className="font-bold text-lg text-purple-600 font-sans"
                                  aria-label={getRewardAriaLabel(submission.tasks)}
                                >
                                  {formatRewardDisplay(submission.tasks)}
                                </span>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 rounded-full font-medium transition-all duration-200 hover:scale-105"
                            >
                              <Info className="w-4 h-4 mr-2" />
                              Click to view details
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="approved" className="space-y-6 mt-8">
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400 flex items-center justify-center">
                      <Info className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-blue-800 text-sm font-medium font-sans">Only tasks approved today are shown here</p>
                  </div>
                  
                  {approvedSubmissions.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-10 h-10 text-green-400" />
                      </div>
                      <p className="text-lg font-medium font-sans text-black">No tasks approved today</p>
                      <p className="text-sm mt-2 font-sans text-black">Approved tasks will appear here!</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {approvedSubmissions.map((submission) => (
                        <Card 
                          key={submission.id} 
                          className="rounded-2xl shadow-sm border border-black/5 bg-white cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] border-l-4 border-l-green-400"
                          onClick={() => handleSubmissionClick(submission)}
                        >
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <h4 className="font-bold text-lg font-sans text-black mb-1">{submission.tasks.title}</h4>
                                <p className="font-sans text-black font-medium">{submission.tasks.businesses.business_name}</p>
                                <p className="text-sm font-sans text-black mt-1">Completed: {new Date(submission.submitted_at).toLocaleDateString()}</p>
                              </div>
                              <div className="flex flex-col items-end space-y-2">
                                <Badge className="bg-green-100 text-green-800 px-3 py-1 rounded-full font-medium flex items-center space-x-1">
                                  <CheckCircle className="w-3 h-3" />
                                  <span>Approved</span>
                                </Badge>
                                <span 
                                  className="font-bold text-lg text-green-600 font-sans"
                                  aria-label={getRewardAriaLabel(submission.tasks)}
                                >
                                  {formatRewardDisplay(submission.tasks)}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white border-0 rounded-full font-medium transition-all duration-200 hover:scale-105"
                              >
                                <Info className="w-4 h-4 mr-2" />
                                View details
                              </Button>
                              {submission.proof_url && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  asChild
                                  className="bg-blue-500 hover:bg-blue-600 text-white border-0 rounded-full font-medium transition-all duration-200 hover:scale-105"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <a
                                    href={submission.proof_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <ExternalLink className="w-4 h-4 mr-2" />
                                    View Post
                                  </a>
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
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
