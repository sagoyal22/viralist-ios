import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { track } from '@/lib/analytics';

interface Props {
  trigger?: React.ReactNode;
}

export const RequestBusinessDialog = ({ trigger }: Props) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      track('cta_clicked', {
        cta: 'request_business_open',
        location: 'businesses_page',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to request a business.');
      return;
    }
    const name = businessName.trim();
    if (!name) {
      toast.error('Please enter a business name.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('business_requests').insert({
      requested_by: user.id,
      business_name: name,
      note: note.trim() || null,
    });
    setSubmitting(false);

    if (error) {
      console.error('business request error', error);
      track('cta_clicked', {
        cta: 'request_business_submit',
        location: 'businesses_page',
        success: false,
        error: error.message,
      });
      toast.error('Could not submit request. Please try again.');
      return;
    }

    track('cta_clicked', {
      cta: 'request_business_submit',
      location: 'businesses_page',
      success: true,
      business_name: name,
      has_note: note.trim().length > 0,
    });

    toast.success('Thanks! We received your request.');
    setBusinessName('');
    setNote('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white font-bricolage rounded-full backdrop-blur-sm border border-white/30"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Request business
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-bricolage">Request a business</DialogTitle>
          <DialogDescription>
            Know a local spot that should be on Viralist? Let us know and we'll reach out.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="biz-name">Business name</Label>
            <Input
              id="biz-name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Sunset Coffee Co."
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="biz-note">Anything else? (optional)</Label>
            <Textarea
              id="biz-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Why would they be a great fit?"
              maxLength={500}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              {submitting ? 'Submitting…' : 'Submit request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
