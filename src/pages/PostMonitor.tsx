
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, XCircle, Clock, ExternalLink, ArrowLeft, BarChart3, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ManualAnalyticsModal } from '@/components/analytics/ManualAnalyticsModal';

type PostStatus = 'healthy' | 'tag_missing' | 'deleted' | 'expired';

const PostMonitor = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);

  useEffect(() => {
    const fetchPosts = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('post_monitoring')
        .select(`
          *,
          task_submissions!inner (
            *,
            tasks (*)
          )
        `)
        .eq('task_submissions.influencer_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setPosts(data);
      }
      setLoading(false);
    };

    fetchPosts();

    // Set up real-time updates
    const channel = supabase
      .channel('post-monitoring')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_monitoring'
        },
        () => fetchPosts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const simulateStatusChange = async (postId: string) => {
    const statuses: PostStatus[] = ['healthy', 'tag_missing', 'deleted'];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    
    try {
      const { error } = await supabase
        .from('post_monitoring')
        .update({ 
          status: randomStatus,
          last_checked: new Date().toISOString()
        })
        .eq('id', postId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Post status changed to ${randomStatus.replace('_', ' ')}`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleManualAnalytics = (post: any) => {
    setSelectedPost(post);
    setShowAnalyticsModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'tag_missing': return 'bg-yellow-100 text-yellow-800';
      case 'deleted': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />;
      case 'tag_missing': return <AlertTriangle className="w-4 h-4" />;
      case 'deleted': return <XCircle className="w-4 h-4" />;
      case 'expired': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diffMs = expires.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffMs <= 0) return 'Expired';
    return `${diffHours}h ${diffMinutes}m remaining`;
  };

  const needsManualEntry = (post: any) => {
    return post.manual_entry_required && !post.manual_entry_completed && 
           new Date() > new Date(post.expires_at);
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
          <Button 
            variant="ghost" 
            onClick={() => navigate('/businesses')}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gradient">Post Monitor</h1>
            <p className="text-gray-600">Track your submitted posts and their performance</p>
          </div>
        </div>

        <div className="space-y-6">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{post.task_submissions.tasks.title}</CardTitle>
                    <CardDescription className="mt-1">
                      Platform: {post.platform} • Submitted: {new Date(post.created_at).toLocaleDateString()}
                      {post.account_is_private && <span className="text-orange-600"> • Private Account</span>}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(post.status)}>
                      {getStatusIcon(post.status)}
                      <span className="ml-2 capitalize">{post.status.replace('_', ' ')}</span>
                    </Badge>
                    {needsManualEntry(post) && (
                      <Badge variant="outline" className="text-orange-600 border-orange-300">
                        <Upload className="w-3 h-3 mr-1" />
                        Manual Entry Required
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <ExternalLink className="w-4 h-4 text-gray-600" />
                      <span className="text-sm font-medium">Post URL</span>
                    </div>
                    <a 
                      href={post.post_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm truncate max-w-xs"
                    >
                      {post.post_url}
                    </a>
                  </div>

                  {/* Analytics Data */}
                  {(post.like_count > 0 || post.comment_count > 0) && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <BarChart3 className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium">Likes</span>
                        </div>
                        <p className="text-xl font-bold text-blue-600">{post.like_count}</p>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <BarChart3 className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium">Comments</span>
                        </div>
                        <p className="text-xl font-bold text-green-600">{post.comment_count}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-600" />
                      <span className="text-sm font-medium">Monitoring Period</span>
                    </div>
                    <span className="text-sm text-gray-600">
                      {getTimeRemaining(post.expires_at)}
                    </span>
                  </div>

                  {needsManualEntry(post) && (
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <Upload className="w-5 h-5 text-orange-600 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-medium text-orange-800">Manual Analytics Required</h4>
                          <p className="text-sm text-orange-700 mt-1">
                            Since your account is private, please manually enter your post's current analytics data.
                          </p>
                          <Button
                            onClick={() => handleManualAnalytics(post)}
                            className="mt-3 bg-orange-600 hover:bg-orange-700"
                            size="sm"
                          >
                            Enter Analytics Data
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {post.status === 'tag_missing' && (
                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <p className="text-yellow-800 text-sm">
                        ⚠️ Warning: Required tags or mentions may be missing from your post. 
                        Please check and update your post to maintain compliance.
                      </p>
                    </div>
                  )}

                  {post.status === 'deleted' && (
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="text-red-800 text-sm">
                        ❌ Post appears to have been deleted. This may affect your reward status.
                      </p>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button
                      onClick={() => simulateStatusChange(post.id)}
                      variant="outline"
                      size="sm"
                    >
                      Simulate Status Change
                    </Button>
                    <Button
                      onClick={() => window.open(post.post_url, '_blank')}
                      variant="outline"
                      size="sm"
                    >
                      View Post
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {posts.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-2xl font-semibold text-gray-700 mb-4">No Posts to Monitor</h3>
              <p className="text-gray-600 mb-6">Submit some tasks to see your posts being monitored here!</p>
              <Button 
                onClick={() => navigate('/businesses')}
                className="bg-gradient-primary hover:opacity-90"
              >
                Find Tasks
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Manual Analytics Modal */}
      <ManualAnalyticsModal
        isOpen={showAnalyticsModal}
        onClose={() => setShowAnalyticsModal(false)}
        postMonitoring={selectedPost}
        onSuccess={() => {
          // Refresh posts data
          window.location.reload();
        }}
      />
    </div>
  );
};

export default PostMonitor;
