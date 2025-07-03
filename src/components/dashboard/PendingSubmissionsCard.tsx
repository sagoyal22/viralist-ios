
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Clock, User, ExternalLink, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PendingSubmissionsCardProps {
  businessId: string;
}

export const PendingSubmissionsCard = ({ businessId }: PendingSubmissionsCardProps) => {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchPendingSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('task_submissions')
        .select(`
          *,
          tasks!inner (
            title,
            reward,
            business_id,
            businesses (
              business_name
            )
          )
        `)
        .eq('tasks.business_id', businessId)
        .eq('status', 'pending')
        .order('submitted_at', { ascending: false });

      if (error) throw error;

      // Enrich with influencer data
      const enrichedSubmissions = await Promise.all(
        (data || []).map(async (submission) => {
          const { data: influencerData } = await supabase
            .from('influencers')
            .select('full_name, instagram_handle, email')
            .eq('user_id', submission.influencer_id)
            .single();

          return {
            ...submission,
            influencer: influencerData
          };
        })
      );

      setSubmissions(enrichedSubmissions);
    } catch (error: any) {
      console.error('Error fetching pending submissions:', error);
      toast({
        title: "Error",
        description: "Failed to load pending submissions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingSubmissions();
  }, [businessId]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Pending Submissions</span>
          </CardTitle>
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
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Pending Submissions</span>
          </div>
          <Badge className="bg-yellow-100 text-yellow-800">
            {submissions.length} pending
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {submissions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No pending submissions</p>
            <p className="text-sm mt-2">New submissions will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.slice(0, 5).map((submission) => (
              <div key={submission.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold">{submission.tasks.title}</h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                      <User className="w-4 h-4" />
                      <span>{submission.influencer?.full_name || 'Unknown'}</span>
                      {submission.influencer?.instagram_handle && (
                        <span className="text-blue-600">@{submission.influencer.instagram_handle}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    {new Date(submission.submitted_at).toLocaleDateString()}
                  </div>
                </div>
                
                {submission.proof_url && (
                  <div className="mt-3">
                    <a
                      href={submission.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>View Proof</span>
                    </a>
                  </div>
                )}
              </div>
            ))}
            
            {submissions.length > 5 && (
              <div className="text-center pt-4">
                <Button variant="outline" size="sm">
                  View All ({submissions.length})
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
