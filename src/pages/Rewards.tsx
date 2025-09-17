import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { formatRewardDisplay } from '@/utils/rewardDisplay';
import { 
  CheckCircle, 
  MapPin, 
  Copy, 
  QrCode, 
  Eye, 
  Store,
  Calendar,
  Gift,
  User
} from 'lucide-react';
import { format } from 'date-fns';

interface RewardSubmission {
  id: string;
  code?: string;
  status: string;
  reviewed_at: string;
  task: ({
    id: string;
    title: string;
    reward: number;
    reward_description: string;
    businesses: {
      id: string;
      business_name: string;
      location: string;
      logo_url: string;
    };
  }) | null;
}

const Rewards = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState<RewardSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth?next=/rewards');
      return;
    }
    
    fetchApprovedSubmissions();
  }, [user, navigate]);

  const fetchApprovedSubmissions = async () => {
    try {
      // Fetch active vouchers for this influencer
      const { data, error } = await supabase
        .from('vouchers')
        .select(`
          id,
          code,
          status,
          approved_at,
          task_id,
          business_id
        `)
        .eq('influencer_id', user?.id)
        .eq('status', 'active')
        .order('approved_at', { ascending: false });

      if (error) throw error;

      // For each voucher, fetch the related task and business data
      const vouchersWithDetails = await Promise.all(
        (data || []).map(async (voucher) => {
          const { data: taskData, error: taskError } = await supabase
            .from('tasks')
            .select(`
              id,
              title,
              reward,
              reward_description,
              businesses!business_id (
                id,
                business_name,
                location,
                logo_url
              )
            `)
            .eq('id', voucher.task_id)
            .maybeSingle();

          let finalTask = taskData as any | null;

          if (taskError) {
            console.warn('Task details not accessible, falling back to business only:', taskError);
          }

          // If task is not visible due to RLS (e.g., status not live), fetch business info directly
          if (!finalTask && voucher.business_id) {
            const { data: businessData } = await supabase
              .from('businesses')
              .select('id, business_name, location, logo_url')
              .eq('id', voucher.business_id)
              .maybeSingle();

            if (businessData) {
              finalTask = {
                id: voucher.task_id,
                title: 'Approved Task',
                reward: 0,
                reward_description: '',
                businesses: businessData
              } as any;
            }
          }

          return {
            id: voucher.id,
            code: voucher.code,
            status: 'approved',
            reviewed_at: voucher.approved_at,
            task: finalTask
          } as RewardSubmission;
        })
      );

      setSubmissions(vouchersWithDetails);
    } catch (error: any) {
      console.error('Error fetching vouchers:', error);
      toast({
        title: "Error",
        description: "Failed to load your rewards",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const generateVerificationCode = (submission: RewardSubmission) => {
    return submission.code || `VRL-${submission.id.slice(-6).toUpperCase()}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Verification code copied to clipboard",
    });
  };

  const toggleExpanded = (submissionId: string) => {
    setExpandedCard(expandedCard === submissionId ? null : submissionId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your rewards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8 relative">
          <div className="absolute top-0 right-0">
            <Button
              onClick={() => navigate('/profile')}
              variant="outline"
              className="border-black/20 hover:bg-gray-50"
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
          </div>
          <h1 id="rewardsTitle" className="text-4xl font-bricolage font-bold text-black mb-2">
            My Rewards
          </h1>
          <p className="text-lg text-[#111318] font-bricolage">
            Show this page in-store to redeem your rewards.
          </p>
        </div>

        {/* Empty State */}
        {submissions.length === 0 ? (
          <Card className="text-center py-12 rounded-2xl border border-black/6 shadow-sm">
            <CardContent className="pt-6">
              <Gift className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-bricolage font-semibold text-black mb-2">
                No approved rewards yet
              </h3>
              <p className="text-[#111318] mb-6 max-w-md mx-auto">
                Complete tasks to earn rewards! Browse local businesses and start earning today.
              </p>
              <Button 
                onClick={() => navigate('/businesses')}
                className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 text-white font-medium px-8"
              >
                Browse Businesses
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Rewards List */
          <div className="space-y-6">
            {submissions.map((submission) => {
              const verificationCode = generateVerificationCode(submission);
              const isExpanded = expandedCard === submission.id;
              
              return (
                <Card 
                  key={submission.id} 
                  className="rounded-2xl border border-black/6 shadow-sm overflow-hidden"
                >
                  {/* Card Header */}
                  <CardHeader className="bg-[#F2F3F5] border-b border-black/6 pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-4">
                        {/* Business Logo */}
                        {submission.task?.businesses?.logo_url ? (
                          <img 
                            src={submission.task?.businesses?.logo_url || ''} 
                            alt={`${submission.task?.businesses?.business_name || 'Business'} logo`}
                            className="w-16 h-16 rounded-2xl object-cover border border-black/10"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                            <Store className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                        
                        {/* Business Info */}
                        <div>
                          <h3 className="text-lg font-bricolage font-semibold text-black">
                            {submission.task?.businesses?.business_name || 'Local Business'}
                          </h3>
                          <div className="flex items-center text-[#111318] mt-1">
                            <MapPin className="w-4 h-4 mr-1" />
                            <span className="text-sm">{submission.task?.businesses?.location || 'In-store'}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Approved Badge */}
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100 px-3 py-1">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Approved
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6">
                    {/* Task Details */}
                    <div className="mb-4">
                      <h4 className="text-lg font-bricolage font-semibold text-black mb-2">
                        {submission.task?.title || 'Approved Reward'}
                      </h4>
                      <div className="flex items-center justify-between text-sm text-[#111318]">
                        <div className="flex items-center">
                          <Gift className="w-4 h-4 mr-1" />
                          <span className="font-medium">
                            Reward: {formatRewardDisplay(submission.task)}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>
                            Approved on {format(new Date(submission.reviewed_at), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-3 mb-4">
                      <Button
                        onClick={() => toggleExpanded(submission.id)}
                        className="flex-1 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 text-white font-medium"
                        aria-label={`Show Reward for ${submission.task?.title || 'Approved Reward'}`}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        {isExpanded ? 'Hide' : 'Show'} Reward
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {/* TODO: Open submission detail modal */}}
                        className="border-black/20 hover:bg-gray-50"
                        aria-label={`View details for ${submission.task?.title || 'Approved Reward'}`}
                      >
                        Details
                      </Button>
                    </div>

                    {/* Expanded Verification Panel */}
                    {isExpanded && (
                      <div className="border-t border-black/6 pt-4 mt-4">
                        <div className="bg-[#F2F3F5] rounded-xl p-4">
                          <h5 className="font-bricolage font-semibold text-black mb-2">
                            Show to cashier
                          </h5>
                          <p className="text-sm text-[#111318] mb-4">
                            Show this screen at the counter to receive your reward.
                          </p>
                          
                          {/* Verification Code */}
                          <div className="bg-white rounded-lg p-4 border border-black/10">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-medium text-[#111318]">VERIFICATION CODE</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyToClipboard(verificationCode)}
                                className="h-6 px-2 text-xs hover:bg-gray-100"
                              >
                                <Copy className="w-3 h-3 mr-1" />
                                Copy
                              </Button>
                            </div>
                            <div className="text-2xl font-mono font-bold text-black text-center py-2">
                              {verificationCode}
                            </div>
                          </div>
                          
                          <p className="text-xs text-[#111318] mt-3 text-center">
                            Staff will verify your name and this approval badge.
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Rewards;