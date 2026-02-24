
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Users, Instagram, Trash2 } from 'lucide-react';

interface VerificationCardProps {
  item: any;
  onApprove: (queueId: string, userId: string) => void;
  onReject: (queueId: string, userId: string) => void;
  onRemove?: (queueId: string, userId: string) => void;
  showRemove?: boolean;
}

export const VerificationCard = ({ item, onApprove, onReject, onRemove, showRemove }: VerificationCardProps) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-3">
            <span>{item.influencers?.full_name || 'Unknown User'}</span>
            <Badge variant={item.status === 'pending' ? 'secondary' : 
                         item.status === 'approved' ? 'default' : 'destructive'}>
              {item.status === 'pending' && <Clock className="w-4 h-4 mr-1" />}
              {item.status === 'approved' && <CheckCircle className="w-4 h-4 mr-1" />}
              {item.status === 'rejected' && <XCircle className="w-4 h-4 mr-1" />}
              {item.status}
            </Badge>
          </CardTitle>
          <div className="text-sm text-gray-500">
            {new Date(item.created_at).toLocaleDateString()}
          </div>
        </div>
        <CardDescription>
          {item.influencers?.email}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <Instagram className="w-5 h-5 text-gray-600" />
            <span className="font-medium">Instagram:</span>
            <span>{item.instagram_handle || 'Not provided'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-medium">TikTok:</span>
            <span>{item.tiktok_handle ? `@${item.tiktok_handle}` : 'No TikTok account'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-gray-600" />
            <span className="font-medium">Followers:</span>
            <span>{item.follower_count?.toLocaleString() || 0}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-medium">Meets Minimum:</span>
            {(item.follower_count || 0) >= 100 ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600" />
            )}
          </div>
        </div>
        
        {item.status === 'pending' && (
          <div className="flex space-x-2">
            <Button
              onClick={() => onApprove(item.id, item.user_id)}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Approve
            </Button>
            <Button
              onClick={() => onReject(item.id, item.user_id)}
              variant="destructive"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Reject
            </Button>
          </div>
        )}

        {showRemove && onRemove && (
          <div className="flex space-x-2">
            <Button
              onClick={() => onRemove(item.id, item.user_id)}
              variant="destructive"
              size="sm"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Remove Influencer
            </Button>
          </div>
        )}
        
        {item.reviewed_at && (
          <div className="text-sm text-gray-500 mt-2">
            Reviewed: {new Date(item.reviewed_at).toLocaleString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
