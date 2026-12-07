import { ImageIcon } from 'lucide-react';
import { useObjectUrl } from '../hooks/useObjectUrl';

interface ImageThumbProps {
  blob: Blob;
  alt: string;
  className?: string;
  fit?: 'cover' | 'contain';
}

export function ImageThumb({ blob, alt, className = '', fit = 'cover' }: ImageThumbProps) {
  const url = useObjectUrl(blob);
  return (
    <div className={`checkerboard relative overflow-hidden ${className}`}>
      {url ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ImageIcon className="h-5 w-5 text-zinc-300" />
        </div>
      )}
    </div>
  );
}
