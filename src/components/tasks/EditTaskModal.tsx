import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

type PlatformType = Database['public']['Enums']['platform_type'];
type TaskStatus = Database['public']['Enums']['task_status'];

interface Task {
  id: string;
  title: string;
  description: string;
  platform: PlatformType;
  reward_description: string;
  quantity: number;
  repeat_allowed: boolean;
  status: TaskStatus;
  updated_at: string;
}

interface EditTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onTaskUpdated: (updatedTask: Task) => void;
}

export const EditTaskModal = ({ open, onOpenChange, task, onTaskUpdated }: EditTaskModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    platform: '' as PlatformType,
    reward_description: '',
    quantity: '1',
    status: 'live' as TaskStatus
  });

  const platforms: PlatformType[] = ['instagram', 'tiktok', 'youtube', 'twitter', 'facebook'];
  const statuses: TaskStatus[] = ['live', 'paused', 'completed'];

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description,
        platform: task.platform,
        reward_description: task.reward_description,
        quantity: task.quantity.toString(),
        status: task.status
      });
    }
  }, [task]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!task) return;

    setLoading(true);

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

      const updatedTask = { ...task, ...data };
      onTaskUpdated(updatedTask);
      onOpenChange(false);

      toast({
        title: "Task Updated!",
        description: "Your task has been successfully updated.",
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50" onClick={() => onOpenChange(false)} />
      <div className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-[720px] translate-x-[-50%] translate-y-[-50%] gap-4 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] mx-auto">
        <div className="rounded-2xl border border-black/10 bg-white shadow-xl p-8 transition-all will-change-transform">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-black">Edit Task</h2>
              <p className="text-gray-600 mt-1">Update your task details. Changes are applied immediately.</p>
            </div>
            <button
              onClick={() => onOpenChange(false)}
              className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-black/20 focus:ring-offset-2"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="edit-title" className="text-sm font-semibold text-black">Task Title *</Label>
              <Input
                id="edit-title"
                required
                placeholder="e.g., Post about our new menu item"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description" className="text-sm font-semibold text-black">Description / Instructions *</Label>
              <Textarea
                id="edit-description"
                required
                placeholder="Describe what you want influencers to do..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full min-h-[100px]"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="edit-platform" className="text-sm font-semibold text-black">Platform *</Label>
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
                <Label htmlFor="edit-quantity" className="text-sm font-semibold text-black">Max Influencers Allowed *</Label>
                <Input
                  id="edit-quantity"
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
              <Label htmlFor="edit-reward" className="text-sm font-semibold text-black">What free item is the influencer receiving? *</Label>
              <Input
                id="edit-reward"
                required
                placeholder="1 Boba drink of choice"
                value={formData.reward_description}
                onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
                className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status" className="text-sm font-semibold text-black">Task Status</Label>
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
              disabled={loading}
            >
              {loading ? 'Saving Changes...' : 'Update Task'}
            </Button>

            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-full border border-black/10 px-6 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Dialog>
  );
};