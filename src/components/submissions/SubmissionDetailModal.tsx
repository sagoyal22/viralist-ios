
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink, Clock, CheckCircle, Gift, MapPin, X } from 'lucide-react';
import { formatRewardDisplay, getRewardAriaLabel } from '@/utils/rewardDisplay';

interface SubmissionDetailModalProps {
  submission: any;
  isOpen: boolean;
  onClose: () => void;
}

export const SubmissionDetailModal = ({ submission, isOpen, onClose }: SubmissionDetailModalProps) => {
  if (!submission || !isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-3 h-3" />;
      case 'pending': return <Clock className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  // Handle escape key to close modal
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="max-w-[640px] w-full mx-auto animate-in fade-in-0 zoom-in-95 duration-200">
        <div className="rounded-2xl border border-black/10 bg-white shadow-xl p-8 transition-all">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <h2 className="text-2xl font-bold text-black tracking-tight pr-4">
              {submission.tasks?.title}
            </h2>
            <div className="flex items-center gap-3">
              <Badge className={`${getStatusColor(submission.status)} flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium`}>
                {getStatusIcon(submission.status)}
                <span className="capitalize">{submission.status}</span>
              </Badge>
              <button
                onClick={onClose}
                className="rounded-full p-1 hover:bg-gray-100 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Business Block */}
          {submission.tasks?.businesses && (
            <div className="bg-black/5 rounded-lg p-3 flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                {submission.tasks.businesses.logo_url ? (
                  <img 
                    src={submission.tasks.businesses.logo_url} 
                    alt={`${submission.tasks.businesses.business_name} logo`}
                    className="w-full h-full rounded-lg object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-lg">
                    {submission.tasks.businesses.business_name?.charAt(0)}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-black">{submission.tasks.businesses.business_name}</h3>
                {submission.tasks.businesses.location && (
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {submission.tasks.businesses.location}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Task Info Section */}
          <div className="mb-6">
            <h4 className="font-bold text-sm mb-3 text-black">Task Description</h4>
            <p className="text-gray-600 mb-4">{submission.tasks?.description}</p>
            
            <div className="flex items-center gap-6 text-sm">
              <span className="flex items-center gap-1.5 text-gray-600">
                <Gift className="w-4 h-4 text-purple-500" />
                <span 
                  aria-label={getRewardAriaLabel(submission.tasks)}
                  className="font-medium"
                >
                  {formatRewardDisplay(submission.tasks)}
                </span>
              </span>
              <span className="flex items-center gap-1.5 text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>Submitted: {new Date(submission.submitted_at).toLocaleDateString()}</span>
              </span>
            </div>
          </div>

          {/* Submitted Proof Section */}
          {submission.proof_url && (
            <div className="mb-6">
              <h4 className="font-bold text-sm mb-3 text-black">Submitted Proof</h4>
              <a
                href={submission.proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-600 hover:underline flex items-center gap-1.5 font-medium transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Social Media Post</span>
              </a>
            </div>
          )}

          {/* Additional Notes */}
          {submission.tips_comments && (
            <div className="mb-6">
              <h4 className="font-bold text-sm mb-3 text-black">Additional Notes</h4>
              <div className="bg-gray-50 rounded-lg p-3 text-gray-700 text-sm">
                {submission.tips_comments}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex justify-end pt-4 border-t border-black/10">
            <Button
              variant="outline"
              onClick={onClose}
              className="rounded-full px-5 py-2 border border-black/10 bg-white hover:shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-black/20"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
