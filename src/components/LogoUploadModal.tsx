import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Upload, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface LogoUploadModalProps {
  businessId: string;
  currentLogoUrl?: string | null;
  currentBusinessName?: string;
  onClose: () => void;
  onLogoUpdate: (logoUrl: string) => void;
  onNameUpdate?: (name: string) => void;
}

export const LogoUploadModal = ({
  businessId,
  currentLogoUrl,
  currentBusinessName = '',
  onClose,
  onLogoUpdate,
  onNameUpdate,
}: LogoUploadModalProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [name, setName] = useState<string>(currentBusinessName);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (!file.type.match(/^image\/(jpeg|jpg|png|webp)$/)) {
      toast.error('Please select a valid image file (JPEG, PNG, or WebP)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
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

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error('Business name cannot be empty');
      return;
    }

    setSaving(true);
    try {
      const updates: { business_name?: string; logo_url?: string } = {};
      let newLogoUrl: string | null = null;

      // Upload new logo if selected
      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${businessId}/${crypto.randomUUID()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('business-logos')
          .upload(fileName, selectedFile, { cacheControl: '3600', upsert: false });
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('business-logos')
          .getPublicUrl(fileName);
        newLogoUrl = publicUrl;
        updates.logo_url = publicUrl;
      }

      if (trimmedName !== currentBusinessName) {
        updates.business_name = trimmedName;
      }

      if (Object.keys(updates).length === 0) {
        toast.info('No changes to save');
        setSaving(false);
        return;
      }

      const { error: updateError } = await supabase
        .from('businesses')
        .update(updates)
        .eq('id', businessId);
      if (updateError) throw updateError;

      // Cleanup old logo
      if (newLogoUrl && currentLogoUrl) {
        const oldPath = currentLogoUrl.split('/').pop();
        if (oldPath) {
          await supabase.storage.from('business-logos').remove([`${businessId}/${oldPath}`]);
        }
      }

      if (newLogoUrl) onLogoUpdate(newLogoUrl);
      if (updates.business_name && onNameUpdate) onNameUpdate(trimmedName);
      toast.success('Business profile updated!');
      onClose();
    } catch (error) {
      console.error('Error updating business:', error);
      toast.error('Failed to update. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const removeLogo = async () => {
    if (!currentLogoUrl) return;
    setSaving(true);
    try {
      const { error: updateError } = await supabase
        .from('businesses')
        .update({ logo_url: null })
        .eq('id', businessId);
      if (updateError) throw updateError;

      const oldPath = currentLogoUrl.split('/').pop();
      if (oldPath) {
        await supabase.storage.from('business-logos').remove([`${businessId}/${oldPath}`]);
      }

      onLogoUpdate('');
      setPreviewUrl(null);
      setSelectedFile(null);
      toast.success('Logo removed');
    } catch (error) {
      console.error('Error removing logo:', error);
      toast.error('Failed to remove logo.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmRemove = () => {
    if (confirm('Remove current logo? You can upload a new one anytime.')) {
      removeLogo();
    }
  };

  const hasChanges = !!selectedFile || name.trim() !== currentBusinessName;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" aria-describedby="business-edit-description">
        <DialogHeader>
          <DialogTitle>Edit Business Profile</DialogTitle>
        </DialogHeader>

        <div id="business-edit-description" className="space-y-6">
          {/* Business Name */}
          <div className="space-y-2">
            <Label htmlFor="business-name">Business Name</Label>
            <Input
              id="business-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your business name"
              maxLength={80}
            />
            <p className="text-xs text-gray-500">
              This name is visible to customers and influencers.
            </p>
          </div>

          {/* Current / New Logo Preview */}
          {(currentLogoUrl || previewUrl) && (
            <div className="space-y-2">
              <Label>{previewUrl ? 'New Logo Preview' : 'Current Logo'}</Label>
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
            <Label>Upload New Logo</Label>
            <div
              className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-gray-400'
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
                <p className="text-xs text-gray-500">PNG, JPG, or WebP up to 5MB</p>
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
                  disabled={saving}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remove logo
                </Button>
              )}
            </div>

            <div className="space-x-2">
              <Button variant="outline" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!hasChanges || saving}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-medium transition-opacity"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
