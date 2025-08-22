import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Upload, X, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface LogoUploadModalProps {
  businessId: string;
  currentLogoUrl?: string | null;
  onClose: () => void;
  onLogoUpdate: (logoUrl: string) => void;
}

export const LogoUploadModal = ({ businessId, currentLogoUrl, onClose, onLogoUpdate }: LogoUploadModalProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!file.type.match(/^image\/(jpeg|jpg|png|webp)$/)) {
      toast.error('Please select a valid image file (JPEG, PNG, or WebP)');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setSelectedFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const uploadLogo = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Generate unique filename
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${businessId}/${crypto.randomUUID()}.${fileExt}`;

      // Upload to Supabase storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('business-logos')
        .upload(fileName, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('business-logos')
        .getPublicUrl(fileName);

      // Update business record
      const { error: updateError } = await supabase
        .from('businesses')
        .update({ logo_url: publicUrl })
        .eq('id', businessId);

      if (updateError) {
        throw updateError;
      }

      // Clean up old logo if it exists
      if (currentLogoUrl) {
        const oldPath = currentLogoUrl.split('/').pop();
        if (oldPath) {
          await supabase.storage
            .from('business-logos')
            .remove([`${businessId}/${oldPath}`]);
        }
      }

      onLogoUpdate(publicUrl);
      toast.success('Logo updated successfully!');
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error('Failed to upload logo. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = async () => {
    if (!currentLogoUrl) return;

    setUploading(true);
    try {
      // Update business record to remove logo
      const { error: updateError } = await supabase
        .from('businesses')
        .update({ logo_url: null })
        .eq('id', businessId);

      if (updateError) {
        throw updateError;
      }

      // Remove file from storage
      const oldPath = currentLogoUrl.split('/').pop();
      if (oldPath) {
        await supabase.storage
          .from('business-logos')
          .remove([`${businessId}/${oldPath}`]);
      }

      onLogoUpdate('');
      toast.success('Logo removed successfully!');
    } catch (error) {
      console.error('Error removing logo:', error);
      toast.error('Failed to remove logo. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmRemove = () => {
    if (confirm('Remove current logo? You can upload a new one anytime.')) {
      removeLogo();
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" aria-describedby="logo-upload-description">
        <DialogHeader>
          <DialogTitle>Edit Business Logo</DialogTitle>
        </DialogHeader>
        
        <div id="logo-upload-description" className="space-y-6">
          {/* Current Logo Preview */}
          {(currentLogoUrl || previewUrl) && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                {previewUrl ? 'New Logo Preview' : 'Current Logo'}
              </label>
              <div className="relative w-full h-32 bg-gray-50 rounded-lg overflow-hidden border">
                <img
                  src={previewUrl || currentLogoUrl || ''}
                  alt="Logo preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Upload Area */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Upload New Logo
            </label>
            <div
              className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive 
                  ? 'border-primary bg-primary/5' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="space-y-2">
                <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                <div className="text-sm text-gray-600">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-medium text-primary hover:text-primary/80"
                  >
                    Click to upload
                  </button>
                  {' '}or drag and drop
                </div>
                <p className="text-xs text-gray-500">
                  PNG, JPG, or WebP up to 5MB
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileInput}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between">
            <div>
              {currentLogoUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleConfirmRemove}
                  disabled={uploading}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remove logo
                </Button>
              )}
            </div>
            
            <div className="space-x-2">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={uploading}
              >
                Cancel
              </Button>
              <Button
                onClick={uploadLogo}
                disabled={!selectedFile || uploading}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-medium transition-opacity"
              >
                {uploading ? 'Uploading...' : 'Save Logo'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};