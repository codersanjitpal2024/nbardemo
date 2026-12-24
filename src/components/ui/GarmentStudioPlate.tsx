import React, { useEffect, useState } from 'react';
import type { FabricPattern, GarmentType3D } from '../../types';
import { cn } from '../../lib/utils';
import { getDummyProductImage } from '../../lib/dummyImages';

interface GarmentStudioPlateProps {
  garmentType: GarmentType3D;
  colorHex?: string;
  pattern?: FabricPattern;
  imageUrl?: string;
  alt?: string;
  className?: string;
  showHanger?: boolean;
  showLabel?: boolean;
  backdropColor?: string;
}

/**
 * Displays the authentic database image when available.
 * If no database image is provided (or if it fails to load), automatically
 * falls back to the local dummy raster studio image under /public/images/.
 */
export const GarmentStudioPlate: React.FC<GarmentStudioPlateProps> = ({
  garmentType,
  colorHex = '#F3ECE0',
  pattern = 'linen',
  imageUrl,
  alt = 'NBAR APPARELS garment',
  className,
}) => {
  const dummySrc = getDummyProductImage(garmentType, pattern, colorHex);
  const [src, setSrc] = useState<string>(imageUrl && imageUrl.trim() ? imageUrl : dummySrc);
  const [usingDummy, setUsingDummy] = useState<boolean>(!(imageUrl && imageUrl.trim()));

  useEffect(() => {
    const hasDbImage = Boolean(imageUrl && imageUrl.trim());
    setSrc(hasDbImage ? imageUrl! : dummySrc);
    setUsingDummy(!hasDbImage);
  }, [imageUrl, dummySrc]);

  return (
    <div className={cn('relative overflow-hidden bg-[#F4EEE5] select-none', className)}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => {
          if (src !== dummySrc) {
            setSrc(dummySrc);
            setUsingDummy(true);
          }
        }}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      {usingDummy && (
        <span className="sr-only">Dummy preview image — upload real product photo in Admin Dashboard</span>
      )}
    </div>
  );
};
