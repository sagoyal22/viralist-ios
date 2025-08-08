import { useState, useEffect } from 'react';
import { removeBackground, loadImage } from '@/utils/backgroundRemoval';

interface BackgroundRemovedImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}

const BackgroundRemovedImage = ({ src, alt, className, fallbackClassName }: BackgroundRemovedImageProps) => {
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const processImage = async () => {
      try {
        setIsProcessing(true);
        setError(false);
        
        // Fetch the image
        const response = await fetch(src);
        const blob = await response.blob();
        
        // Load image element
        const imageElement = await loadImage(blob);
        
        // Remove background
        const processedBlob = await removeBackground(imageElement);
        
        // Create URL for the processed image
        const url = URL.createObjectURL(processedBlob);
        setProcessedImageUrl(url);
      } catch (err) {
        console.error('Failed to process image:', err);
        setError(true);
      } finally {
        setIsProcessing(false);
      }
    };

    processImage();

    // Cleanup URL when component unmounts
    return () => {
      if (processedImageUrl) {
        URL.revokeObjectURL(processedImageUrl);
      }
    };
  }, [src]);

  if (error) {
    // Fallback to original image if processing fails
    return <img src={src} alt={alt} className={fallbackClassName || className} />;
  }

  if (isProcessing || !processedImageUrl) {
    // Show loading state or original image while processing
    return (
      <div className={className}>
        <div className="animate-pulse bg-white/20 rounded-lg w-full h-full"></div>
      </div>
    );
  }

  return <img src={processedImageUrl} alt={alt} className={className} />;
};

export default BackgroundRemovedImage;