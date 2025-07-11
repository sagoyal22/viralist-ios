import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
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
    repeat_allowed: false,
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
        repeat_allowed: task.repeat_allowed,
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
          repeat_allowed: formData.repeat_allowed,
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
      <DialogContent className="max-w-2xl h-[85vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl text-gradient">Edit Task</DialogTitle>
          <DialogDescription>
            Update your task details. Changes will be reflected immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-4 mt-4 pb-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Task Title *</Label>
              <Input
                id="edit-title"
                required
                placeholder="e.g., Post about our new menu item"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description / Instructions *</Label>
              <Textarea
                id="edit-description"
                required
                placeholder="Describe what you want influencers to do..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-platform">Platform *</Label>
                <Select value={formData.platform} onValueChange={(value: PlatformType) => setFormData(prev => ({ ...prev, platform: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {platforms.map(platform => (
                      <SelectItem key={platform} value={platform}>
                        {platform.charAt(0).toUpperCase() + platform.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-quantity">Max Influencers Allowed *</Label>
                <Input
                  id="edit-quantity"
                  type="number"
                  min="1"
                  required
                  placeholder="10"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-reward">What free item is the influencer receiving? *</Label>
              <Input
                id="edit-reward"
                required
                placeholder="1 Boba drink of choice"
                value={formData.reward_description}
                onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Task Status</Label>
              <Select value={formData.status} onValueChange={(value: TaskStatus) => setFormData(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map(status => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="edit-repeat"
                checked={formData.repeat_allowed}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, repeat_allowed: checked }))}
              />
              <Label htmlFor="edit-repeat">Allow repeat submissions from same influencer</Label>
            </div>
          </form>
        </div>

        {/* Fixed footer with buttons - always visible */}
        <div className="flex-shrink-0 border-t pt-4 mt-4">
          <div className="flex space-x-3">
            <Button 
              onClick={handleSubmit}
              className="flex-1 bg-gradient-primary hover:opacity-90 text-white font-medium px-6 py-3 transition-opacity"
              disabled={loading}
            >
              {loading ? 'Updating Task...' : 'Update Task'}
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-border text-muted-foreground bg-background hover:bg-muted hover:border-muted-foreground font-medium px-6 py-3 transition-colors"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};