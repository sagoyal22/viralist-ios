
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Home, Heart, MessageCircle, BarChart3, Target } from 'lucide-react';

const BusinessAnalytics = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch business
        const { data: businessData, error: businessError } = await supabase
          .from('businesses')
          .select('*')
          .eq('id', businessId)
          .eq('user_id', user.id)
          .single();

        if (businessError) throw businessError;
        setBusiness(businessData);

        // Fetch real analytics from post_monitoring table
        const { data: postData } = await supabase
          .from('post_monitoring')
          .select(`
            like_count,
            comment_count,
            final_update_completed,
            manual_entry_completed,
            platform,
            created_at,
            task_submissions!inner (
              id,
              tasks!inner (
                title,
                business_id
              )
            )
          `)
          .eq('task_submissions.tasks.business_id', businessId)
          .not('like_count', 'is', null)
          .not('comment_count', 'is', null);

        console.log('Fetched post monitoring data:', postData);

        // Calculate real analytics from actual post data
        const totalLikes = postData?.reduce((sum, post) => sum + (post.like_count || 0), 0) || 0;
        const totalComments = postData?.reduce((sum, post) => sum + (post.comment_count || 0), 0) || 0;
        const totalSubmissions = postData?.length || 0;

        // Get QR scans and other metrics
        const { data: qrScans } = await supabase
          .from('qr_scans')
          .select('id')
          .eq('business_id', businessId);

        const qrScanCount = qrScans?.length || 0;

        setAnalytics({
          total_likes: totalLikes,
          total_comments: totalComments,
          total_submissions: totalSubmissions,
          avg_likes_per_post: totalSubmissions > 0 ? (totalLikes / totalSubmissions).toFixed(1) : 0,
          avg_comments_per_post: totalSubmissions > 0 ? (totalComments / totalSubmissions).toFixed(1) : 0,
          qr_scans: qrScanCount,
          page_views: qrScanCount * 2, // Approximate page views based on QR scans
          tasks_completed: totalSubmissions,
          total_engagement: totalLikes + totalComments
        });

        // Set top performing posts
        const sortedPosts = postData?.sort((a, b) => 
          ((b.like_count || 0) + (b.comment_count || 0)) - ((a.like_count || 0) + (a.comment_count || 0))
        ).slice(0, 5) || [];

        setSubmissions(sortedPosts);

      } catch (error: any) {
        console.error('Error fetching analytics data:', error);
        navigate('/businesses');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [businessId, user, navigate]);

  const handleExportCSV = () => {
    if (!analytics) return;

    const csvData = [
      ['Metric', 'Value'],
      ['Total Submissions', analytics.total_submissions],
      ['Total Likes', analytics.total_likes],
      ['Total Comments', analytics.total_comments],
      ['Average Likes per Post', analytics.avg_likes_per_post],
      ['Average Comments per Post', analytics.avg_comments_per_post],
      ['QR Scans', analytics.qr_scans],
      ['Page Views', analytics.page_views],
      ['Tasks Completed', analytics.tasks_completed],
      ['Total Engagement', analytics.total_engagement]
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${business?.business_name || 'business'}-analytics.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
      <div className="max-w-6xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/business/${businessId}/dashboard`)}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/')}
            >
              <Home className="w-4 h-4 mr-2" />
              Home
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gradient">Analytics</h1>
              {business && <p className="text-gray-600">{business.business_name}</p>}
            </div>
          </div>
          <Button onClick={handleExportCSV} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Real Analytics Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.total_submissions || 0}</div>
              <p className="text-xs text-muted-foreground">
                Posts with analytics data
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
              <Heart className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{analytics?.total_likes || 0}</div>
              <p className="text-xs text-muted-foreground">
                {analytics?.avg_likes_per_post || 0} avg per post
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Comments</CardTitle>
              <MessageCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{analytics?.total_comments || 0}</div>
              <p className="text-xs text-muted-foreground">
                {analytics?.avg_comments_per_post || 0} avg per post
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Engagement</CardTitle>
              <BarChart3 className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{analytics?.total_engagement || 0}</div>
              <p className="text-xs text-muted-foreground">
                Likes + Comments combined
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Performance Data */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Posts</CardTitle>
              <CardDescription>Posts with highest engagement from influencers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {submissions.length > 0 ? submissions.map((submission, index) => (
                  <div key={submission.task_submissions.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{submission.task_submissions.tasks.title}</p>
                        <p className="text-xs text-gray-600">{submission.platform}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2 text-sm">
                        <Heart className="w-3 h-3 text-red-500" />
                        <span>{submission.like_count || 0}</span>
                        <MessageCircle className="w-3 h-3 text-blue-500" />
                        <span>{submission.comment_count || 0}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {(submission.like_count || 0) + (submission.comment_count || 0)} total
                      </p>
                    </div>
                  </div>
                )) : (
                  <p className="text-gray-500 text-center py-4">No submissions with analytics data yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Platform Breakdown</CardTitle>
              <CardDescription>Real engagement by social media platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['Instagram', 'TikTok'].map((platform) => {
                  const platformPosts = submissions.filter(s => 
                    s.platform.toLowerCase() === platform.toLowerCase()
                  );
                  const totalEngagement = platformPosts.reduce((sum, post) => 
                    sum + (post.like_count || 0) + (post.comment_count || 0), 0
                  );
                  
                  return (
                    <div key={platform} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{platform}</p>
                        <p className="text-sm text-gray-600">{platformPosts.length} posts</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{totalEngagement}</p>
                        <p className="text-sm text-gray-600">total engagement</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BusinessAnalytics;
