
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink, Clock, CheckCircle, Building, User } from 'lucide-react';
import { formatRewardDisplay, getRewardAriaLabel } from '@/utils/rewardDisplay';

interface SubmissionDetailModalProps {
  submission: any;
  isOpen: boolean;
  onClose: () => void;
}

export const SubmissionDetailModal = ({ submission, isOpen, onClose }: SubmissionDetailModalProps) => {
  if (!submission) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{submission.tasks?.title}</span>
            <Badge className={`${getStatusColor(submission.status)} flex items-center space-x-1`}>
              {getStatusIcon(submission.status)}
              <span className="capitalize">{submission.status}</span>
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Business Info */}
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <Building className="w-8 h-8 text-gray-600" />
            <div>
              <h3 className="font-semibold">{submission.tasks?.businesses?.business_name}</h3>
              <p className="text-sm text-gray-600">{submission.tasks?.businesses?.location}</p>
            </div>
          </div>

          {/* Task Details */}
          <div className="space-y-3">
            <h4 className="font-semibold">Task Description</h4>
            <p className="text-gray-700">{submission.tasks?.description}</p>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span className="flex items-center space-x-1">
                <span>💰</span>
                <span 
                  aria-label={getRewardAriaLabel(submission.tasks)}
                >
                  {formatRewardDisplay(submission.tasks)}
                </span>
              </span>
              <span className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Submitted: {new Date(submission.submitted_at).toLocaleDateString()}</span>
              </span>
            </div>
          </div>

          {/* Proof URL */}
          {submission.proof_url && (
            <div className="space-y-2">
              <h4 className="font-semibold">Submitted Proof</h4>
              <a
                href={submission.proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 underline"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Social Media Post</span>
              </a>
            </div>
          )}

          {/* Additional Message */}
          {submission.tips_comments && (
            <div className="space-y-2">
              <h4 className="font-semibold">Additional Notes</h4>
              <p className="text-gray-700 p-3 bg-gray-50 rounded-lg">{submission.tips_comments}</p>
            </div>
          )}

          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
