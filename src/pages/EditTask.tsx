
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Home } from 'lucide-react';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import type { Database } from '@/integrations/supabase/types';

type Task = Database['public']['Tables']['tasks']['Row'];
type Platform = Database['public']['Enums']['platform_type'];
type TaskStatus = Database['public']['Enums']['task_status'];

const EditTask = () => {
  const { businessId, taskId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    platform: '' as Platform,
    reward: 0,
    reward_description: '',
    status: '' as TaskStatus
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchTask = async () => {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .eq('id', taskId)
          .eq('business_id', businessId)
          .single();

        if (error) throw error;
        
        setTask(data);
        setFormData({
          title: data.title,
          description: data.description,
          platform: data.platform,
          reward: data.reward,
          reward_description: data.reward_description,
          status: data.status || 'live'
        });
      } catch (error: any) {
        toast({
          title: "Error",
          description: "Failed to load task",
          variant: "destructive"
        });
        navigate(`/business/${businessId}/manage-tasks`);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [businessId, taskId, user, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase
        .from('tasks')
        .update({
          title: formData.title,
          description: formData.description,
          platform: formData.platform,
          reward: formData.reward,
          reward_description: formData.reward_description,
          status: formData.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', taskId);

      if (error) throw error;

      toast({
        title: "Task Updated",
        description: "Your task has been successfully updated",
      });

      navigate(`/business/${businessId}/manage-tasks`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePlatformChange = (value: string) => {
    setFormData({ ...formData, platform: value as Platform });
  };

  const handleStatusChange = (value: string) => {
    setFormData({ ...formData, status: value as TaskStatus });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!task) {
    return <div>Task not found</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <div className="flex items-center space-x-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
          >
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/business/${businessId}/manage-tasks`)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Manage Tasks
          </Button>
          <h1 className="text-2xl font-bold text-gradient">Edit Task</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Edit Task Details</CardTitle>
            <CardDescription>
              Update your task information and settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title">Task Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Task Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what influencers need to do"
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label htmlFor="platform">Platform</Label>
                <Select value={formData.platform} onValueChange={handlePlatformChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="reward">Reward Amount ($)</Label>
                <Input
                  id="reward"
                  type="number"
                  value={formData.reward}
                  onChange={(e) => setFormData({ ...formData, reward: parseFloat(e.target.value) || 0 })}
                  placeholder="Enter reward amount"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <Label htmlFor="reward_description">Reward Description</Label>
                <Input
                  id="reward_description"
                  value={formData.reward_description}
                  onChange={(e) => setFormData({ ...formData, reward_description: e.target.value })}
                  placeholder="Describe the reward (e.g., Free meal, 20% discount)"
                  required
                />
              </div>

              <div>
                <Label htmlFor="status">Task Status</Label>
                <Select value={formData.status} onValueChange={handleStatusChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="live">Live</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/business/${businessId}/manage-tasks`)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-gradient-primary hover:opacity-90"
                >
                  {saving ? 'Updating...' : 'Update Task'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditTask;
