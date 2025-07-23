import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ActivityItem {
  id: string;
  type: 'task_created' | 'task_submitted';
  actor: string;
  action: string;
  timestamp: string;
  details?: string;
}

export const useRecentActivity = () => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        // Get recent task creations
        const { data: recentTasks } = await supabase
          .from('tasks')
          .select(`
            id,
            title,
            created_at,
            businesses!inner(business_name)
          `)
          .order('created_at', { ascending: false })
          .limit(5);

        // Get recent task submissions
        const { data: recentSubmissions } = await supabase
          .from('task_submissions')
          .select(`
            id,
            submitted_at,
            status,
            tasks!inner(title),
            influencer_id
          `)
          .order('submitted_at', { ascending: false })
          .limit(5);

        // Get influencer emails for submissions
        const submissionActivities = [];
        if (recentSubmissions) {
          for (const submission of recentSubmissions) {
            try {
              const { data: email } = await supabase
                .rpc('get_user_email', { user_id: submission.influencer_id });
              
              submissionActivities.push({
                id: submission.id,
                type: 'task_submitted' as const,
                actor: email || 'Unknown User',
                action: `submitted task "${submission.tasks.title}"`,
                timestamp: submission.submitted_at,
                details: `Status: ${submission.status}`
              });
            } catch (error) {
              console.error('Error fetching user email:', error);
            }
          }
        }

        // Format task activities
        const taskActivities: ActivityItem[] = recentTasks?.map(task => ({
          id: task.id,
          type: 'task_created' as const,
          actor: task.businesses.business_name,
          action: `created task "${task.title}"`,
          timestamp: task.created_at,
        })) || [];

        // Combine and sort all activities
        const allActivities = [...taskActivities, ...submissionActivities]
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 10);

        setActivities(allActivities);
      } catch (error) {
        console.error('Error fetching recent activity:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentActivity();
  }, []);

  return { activities, loading };
};