
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink, Clock, CheckCircle, Gift, MapPin, X, ChevronDown, ChevronUp } from 'lucide-react';
import { formatRewardDisplay, getRewardAriaLabel } from '@/utils/rewardDisplay';
import { createPortal } from 'react-dom';

interface SubmissionDetailModalProps {
  submission: any;
  isOpen: boolean;
  onClose: () => void;
}

export const SubmissionDetailModal = ({ submission, isOpen, onClose }: SubmissionDetailModalProps) => {
  const [descExpanded, setDescExpanded] = useState(false);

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

  const description = submission.tasks?.description || '';
  const isLongDesc = description.length > 120;

  return createPortal(

    <>
      {/* ===== MOBILE: Bottom Sheet (≤768px) ===== */}
      <div className="md:hidden fixed inset-0 z-[9999]">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        <div
          className="
              absolute inset-x-0 bottom-0
              max-h-[calc(100dvh-5rem)]
              bg-white rounded-t-2xl shadow-xl
              animate-in slide-in-from-bottom duration-300
              flex flex-col
              overflow-hidden
              pb-[env(safe-area-inset-bottom)]
            "
          >

          {/* Swipe handle */}
          <div className="flex justify-center pt-3 pb-1 shrink-0">
            <div className="w-10 h-1 rounded-full bg-gray-300" />
          </div>

          {/* Sticky header */}
          <div className="px-4 pb-3 border-b border-black/5 shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h2 className="text-[15px] font-bold text-black leading-snug line-clamp-2">
                  {submission.tasks?.title}
                </h2>
                <div className="flex items-center gap-2 mt-1.5">
                  <Badge className={`${getStatusColor(submission.status)} flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium`}>
                    {getStatusIcon(submission.status)}
                    <span className="capitalize">{submission.status}</span>
                  </Badge>
                  <span className="text-[11px] text-gray-500 truncate">
                    {submission.tasks?.businesses?.business_name}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 hover:bg-gray-100 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3 space-y-3 [-webkit-overflow-scrolling:touch]">
            {/* Business row — compact */}
            {submission.tasks?.businesses && (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
                  {submission.tasks.businesses.logo_url ? (
                    <img 
                      src={submission.tasks.businesses.logo_url} 
                      alt={`${submission.tasks.businesses.business_name} logo`}
                      className="w-full h-full rounded-lg object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-xs">
                      {submission.tasks.businesses.business_name?.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-black truncate">{submission.tasks.businesses.business_name}</p>
                  {submission.tasks.businesses.location && (
                    <p className="text-[11px] text-gray-500 flex items-center gap-0.5 truncate">
                      <MapPin className="w-2.5 h-2.5 shrink-0" />
                      {submission.tasks.businesses.location}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Reward + Date row */}
            <div className="flex items-center justify-between py-2 border-y border-black/5">
              <span className="flex items-center gap-1.5 text-[12px] text-gray-700">
                <Gift className="w-3.5 h-3.5 text-purple-500" />
                <span className="font-medium" aria-label={getRewardAriaLabel(submission.tasks)}>
                  {formatRewardDisplay(submission.tasks)}
                </span>
              </span>
              <span className="flex items-center gap-1 text-[11px] text-gray-500">
                <Calendar className="w-3 h-3" />
                {new Date(submission.submitted_at).toLocaleDateString()}
              </span>
            </div>

            {/* Task Description — collapsible */}
            {description && (
              <div>
                <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Description</p>
                <p className={`text-[13px] text-gray-700 leading-relaxed ${!descExpanded && isLongDesc ? 'line-clamp-3' : ''}`}>
                  {description}
                </p>
                {isLongDesc && (
                  <button 
                    onClick={() => setDescExpanded(!descExpanded)} 
                    className="text-[12px] text-violet-600 font-medium mt-1 flex items-center gap-0.5 min-h-[32px]"
                  >
                    {descExpanded ? 'Show less' : 'Read more'}
                    {descExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                )}
              </div>
            )}

            {/* Additional Notes */}
            {submission.tips_comments && (
              <div>
                <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Notes</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 text-[13px] text-blue-900">
                  <p className="text-[10px] font-semibold text-blue-500 uppercase tracking-wider mb-1">📝 Note from Influencer</p>
                  {submission.tips_comments}
                </div>
              </div>
            )}
          </div>

          {/* Fixed bottom actions */}
          <div className="px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-black/5 shrink-0 space-y-2">
            {submission.proof_url && (
              <a
                href={submission.proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full h-11 rounded-full bg-gradient-to-r from-violet-500 to-orange-400 text-white text-[13px] font-semibold transition hover:opacity-90"
              >
                <ExternalLink className="w-4 h-4" />
                Open Social Media Post
              </a>
            )}
            <Button
              variant="outline"
              onClick={onClose}
              className="w-full rounded-full h-10 border border-black/10 bg-white text-[13px] font-medium text-black hover:bg-gray-50"
            >
              Close
            </Button>
          </div>
        </div>
      </div>

      {/* ===== DESKTOP: Centered Modal (>768px) ===== */}
      <div className="hidden md:flex fixed inset-0 bg-black/40 backdrop-blur-sm items-center justify-center z-50 p-4">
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
                <h4 className="font-bold text-sm mb-3 text-black">Note from Influencer</h4>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-900">
                  <p className="text-[11px] font-semibold text-blue-500 uppercase tracking-wider mb-1.5">📝 Message</p>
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
    </>,
     document.body
  );
};
