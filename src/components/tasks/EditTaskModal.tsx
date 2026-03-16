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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Link2, Plus, X, CalendarIcon, Infinity } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type PlatformType = Database['public']['Enums']['platform_type'];
type TaskStatus = Database['public']['Enums']['task_status'];

const CONTENT_FORMATS = ['Stories', 'Posts', 'Reels'];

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
  content_formats?: string[];
  inspiration_links?: string[];
  expires_at?: string | null;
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
  const [indefinite, setIndefinite] = useState(true);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>(undefined);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    platform: '' as PlatformType,
    reward_description: '',
    quantity: '1',
    status: 'live' as TaskStatus,
    content_formats: [] as string[],
    inspiration_links: [''] as string[],
  });

  const platforms: PlatformType[] = ['instagram', 'tiktok', 'youtube', 'twitter', 'facebook'];
  const statuses: TaskStatus[] = ['live', 'paused', 'completed'];

  useEffect(() => {
    if (task) {
      const hasExpiry = !!task.expires_at;
      setIndefinite(!hasExpiry);
      setExpiresAt(hasExpiry ? new Date(task.expires_at!) : undefined);
      setFormData({
        title: task.title,
        description: task.description,
        platform: task.platform,
        reward_description: task.reward_description,
        quantity: task.quantity.toString(),
        status: task.status,
        content_formats: task.content_formats ?? [],
        inspiration_links: task.inspiration_links?.length ? task.inspiration_links : [''],
      });
    }
  }, [task]);

  const toggleFormat = (fmt: string) => {
    setFormData(prev => ({
      ...prev,
      content_formats: prev.content_formats.includes(fmt)
        ? prev.content_formats.filter(f => f !== fmt)
        : [...prev.content_formats, fmt],
    }));
  };

  const addLink = () => {
    setFormData(prev => ({ ...prev, inspiration_links: [...prev.inspiration_links, ''] }));
  };

  const updateLink = (index: number, value: string) => {
    setFormData(prev => {
      const links = [...prev.inspiration_links];
      links[index] = value;
      return { ...prev, inspiration_links: links };
    });
  };

  const removeLink = (index: number) => {
    setFormData(prev => ({
      ...prev,
      inspiration_links: prev.inspiration_links.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!task) return;

    if (!indefinite && !expiresAt) {
      toast({
        title: "Expiration date required",
        description: "Please select an expiration date or choose indefinite.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const filledLinks = formData.inspiration_links.filter(l => l.trim() !== '');

      const { data, error } = await (supabase
        .from('tasks')
        .update({
          title: formData.title,
          description: formData.description,
          platform: formData.platform,
          reward_description: formData.reward_description,
          quantity: parseInt(formData.quantity),
          status: formData.status,
          updated_at: new Date().toISOString(),
          content_formats: formData.content_formats,
          inspiration_links: filledLinks,
          expires_at: indefinite ? null : expiresAt?.toISOString(),
        } as any)
        .eq('id', task.id)
        .select()
        .single());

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
      <DialogContent className="max-w-[720px] rounded-2xl border border-border bg-card shadow-xl p-8 max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-6">
          <DialogTitle className="text-2xl font-bold text-foreground">Edit Task</DialogTitle>
          <DialogDescription className="text-muted-foreground mt-1">
            Update your task details. Changes are applied immediately.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="edit-title" className="text-sm font-semibold text-foreground">Task Title *</Label>
            <Input
              id="edit-title"
              required
              placeholder="e.g., Post about our new menu item"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="edit-description" className="text-sm font-semibold text-foreground">Description / Instructions *</Label>
            <Textarea
              id="edit-description"
              required
              placeholder="Describe what you want influencers to do..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="min-h-[100px]"
            />
          </div>

          {/* Inspiration Links */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-muted-foreground" />
              Inspiration / Reference Links
              <span className="text-muted-foreground font-normal text-xs">(optional)</span>
            </Label>
            <p className="text-xs text-muted-foreground -mt-1">Add example links to show creators the kind of content you want.</p>
            <div className="space-y-2">
              {formData.inspiration_links.map((link, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    type="url"
                    placeholder="https://..."
                    value={link}
                    onChange={(e) => updateLink(index, e.target.value)}
                  />
                  {formData.inspiration_links.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeLink(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground gap-1.5 px-0"
              onClick={addLink}
            >
              <Plus className="w-4 h-4" />
              Add another link
            </Button>
          </div>

          {/* Content Format */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-foreground">Content Format</Label>
            <p className="text-xs text-muted-foreground -mt-1">What kind of content should creators post?</p>
            <div className="flex gap-2 flex-wrap">
              {CONTENT_FORMATS.map(fmt => {
                const selected = formData.content_formats.includes(fmt);
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => toggleFormat(fmt)}
                    className={`px-4 py-1.5 rounded-full border text-sm font-medium transition-all ${
                      selected
                        ? 'bg-foreground text-background border-foreground'
                        : 'bg-background text-foreground border-border hover:border-foreground/50'
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Platform + Quantity */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="edit-platform" className="text-sm font-semibold text-foreground">Platform *</Label>
              <Select value={formData.platform} onValueChange={(value: PlatformType) => setFormData(prev => ({ ...prev, platform: value }))}>
                <SelectTrigger>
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
              <Label htmlFor="edit-quantity" className="text-sm font-semibold text-foreground">Max Influencers Allowed *</Label>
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

          {/* Reward */}
          <div className="space-y-2">
            <Label htmlFor="edit-reward" className="text-sm font-semibold text-foreground">What free item is the influencer receiving? *</Label>
            <Input
              id="edit-reward"
              required
              placeholder="1 Boba drink of choice"
              value={formData.reward_description}
              onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
            />
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="edit-status" className="text-sm font-semibold text-foreground">Task Status</Label>
            <Select value={formData.status} onValueChange={(value: TaskStatus) => setFormData(prev => ({ ...prev, status: value }))}>
              <SelectTrigger>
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

          {/* Expiration Date */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground">Task Expiration</Label>
            <p className="text-xs text-muted-foreground -mt-1">Control when this task stops being visible to influencers.</p>
            <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <Infinity className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Indefinite</span>
                <span className="text-xs text-muted-foreground">(no end date)</span>
              </div>
              <Switch
                checked={indefinite}
                onCheckedChange={(checked) => {
                  setIndefinite(checked);
                  if (checked) setExpiresAt(undefined);
                }}
              />
            </div>

            {!indefinite && (
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Expiration Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !expiresAt && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expiresAt ? format(expiresAt, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={expiresAt}
                      onSelect={setExpiresAt}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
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
              className="rounded-full px-6 py-2"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
