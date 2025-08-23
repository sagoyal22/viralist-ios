
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, X } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

interface LogoUploadProps {
  onLogoUpload: (url: string) => void;
  currentLogo?: string;
}

const LogoUpload = ({ onLogoUpload, currentLogo }: LogoUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentLogo || null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = event.target.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select a valid image file.');
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('File size must be less than 5MB.');
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `business-logos/${fileName}`;

      console.log('Uploading file to:', filePath);

      const { error: uploadError } = await supabase.storage
        .from('business-logos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      const { data } = supabase.storage
        .from('business-logos')
        .getPublicUrl(filePath);

      console.log('File uploaded successfully, public URL:', data.publicUrl);

      setPreview(data.publicUrl);
      onLogoUpload(data.publicUrl);
      
      toast({
        title: "Success",
        description: "Logo uploaded successfully!",
      });
    } catch (error: any) {
      console.error('Logo upload error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = () => {
    setPreview(null);
    onLogoUpload('');
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="logo" className="text-sm font-bold text-black">Business Logo</Label>
      
      {preview ? (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="Logo preview"
            className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
          />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
            onClick={removeLogo}
            aria-label="Remove logo"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <div className="rounded-lg border border-black/10 bg-white shadow-sm hover:shadow-md transition-all p-6">
          <div className="flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center">
              <Upload className="w-6 h-6 text-gray-400" aria-hidden="true" />
            </div>
            <div>
              <Input
                type="file"
                id="logo"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
              <Label htmlFor="logo" className="cursor-pointer">
                <Button type="button" variant="outline" disabled={uploading} asChild>
                  <span className="px-4 py-2">
                    {uploading ? 'Uploading...' : 'Upload Logo'}
                  </span>
                </Button>
              </Label>
            </div>
            <p className="text-sm text-gray-500">
              JPG, PNG, GIF up to 5MB
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogoUpload;
