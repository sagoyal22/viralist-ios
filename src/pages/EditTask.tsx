import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Eye, Trash2 } from 'lucide-react';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { Database } from '@/integrations/supabase/types';

type PlatformType = Database['public']['Enums']['platform_type'];
type TaskStatus = Database['public']['Enums']['task_status'];
type Task = Database['public']['Tables']['tasks']['Row'];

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
    platform: '' as PlatformType,
    reward_description: '',
    quantity: '1',
    status: 'live' as TaskStatus
  });

  const platforms: PlatformType[] = ['instagram', 'tiktok'];
  const statuses: TaskStatus[] = ['live', 'paused', 'completed'];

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
          reward_description: data.reward_description || '',
          quantity: data.quantity.toString(),
          status: data.status
        });
      } catch (error: any) {
        toast({
          title: "Error",
          description: "Failed to load task details",
          variant: "destructive"
        });
        navigate(`/business/${businessId}/tasks-manage`);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId, businessId, user, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;

    setSaving(true);

    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          title: formData.title,
          description: formData.description,
          platform: formData.platform,
          reward_description: formData.reward_description,
          quantity: parseInt(formData.quantity),
          status: formData.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', task.id)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Task Updated!",
        description: "Your task has been successfully updated.",
      });

      navigate(`/business/${businessId}/tasks/${taskId}`);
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

  const handleDelete = async () => {
    if (!task) return;
    
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: 'deleted' })
        .eq('id', task.id);

      if (error) throw error;

      toast({
        title: "Task Deleted",
        description: "Task has been successfully deleted",
      });

      navigate(`/business/${businessId}/tasks-manage`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-50 text-green-700';
      case 'paused': return 'bg-yellow-50 text-yellow-700';
      case 'completed': return 'bg-blue-50 text-blue-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[800px] mx-auto px-6 py-10 text-center">
          <h1 className="text-2xl font-bold text-black mb-4">Task Not Found</h1>
          <p className="text-muted-foreground mb-6">The task you're looking for doesn't exist.</p>
          <Button
            onClick={() => navigate(`/business/${businessId}/tasks-manage`)}
            className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:brightness-110 text-white font-bold px-6 py-3"
          >
            Back to Tasks
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1000px] mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">Edit Task</h1>
          <p className="text-lg text-muted-foreground">
            Update your campaign details
          </p>
        </div>

        <Card className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <h2 className="text-xl font-semibold text-black">Task Details</h2>
            </div>
            <Badge className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(task.status)}`}>
              {task.status}
            </Badge>
          </div>

          <CardContent className="px-0">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold text-black">Task Title *</Label>
                <Input
                  id="title"
                  required
                  placeholder="e.g., Post about our new menu item"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-semibold text-black">Description / Instructions *</Label>
                <Textarea
                  id="description"
                  required
                  placeholder="Describe what you want influencers to do..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full min-h-[100px]"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label htmlFor="platform" className="text-sm font-semibold text-black">Platform *</Label>
                  <Select value={formData.platform} onValueChange={(value: PlatformType) => setFormData(prev => ({ ...prev, platform: value }))}>
                    <SelectTrigger className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full">
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {platforms.map(platform => (
                        <SelectItem key={platform} value={platform} className="capitalize">
                          {platform}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity" className="text-sm font-semibold text-black">Max Influencers Allowed *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    required
                    placeholder="10"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                    className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reward_description" className="text-sm font-semibold text-black">What free item is the influencer receiving? *</Label>
                <Input
                  id="reward_description"
                  required
                  placeholder="1 Boba drink of choice"
                  value={formData.reward_description}
                  onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
                  className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-semibold text-black">Status</Label>
                <Select value={formData.status} onValueChange={(value: TaskStatus) => setFormData(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map(status => (
                      <SelectItem key={status} value={status} className="capitalize">
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
                <p className="text-purple-900 text-sm mb-2 font-medium">Changes go live immediately</p>
                <p className="text-purple-800 text-xs">
                  Updates to your task will be visible to influencers right away.
                </p>
              </div>

              <Button 
                type="submit" 
                className="w-full rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:brightness-110 hover:-translate-y-0.5 text-white font-bold px-6 py-3 transition-all shadow-md"
                disabled={saving}
              >
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </Button>

              <div className="flex flex-wrap gap-3 justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/business/${businessId}/tasks/${taskId}`)}
                  className="rounded-full border border-black/10 px-6 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full border border-red-200 text-red-600 hover:bg-red-50 px-6 py-2"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Task</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{task.title}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="rounded-full bg-red-600 hover:bg-red-700 text-white"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditTask;