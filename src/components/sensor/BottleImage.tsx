import React from 'react';


interface BottleImageProps {
  imageUrl: string;
  imageRef: React.RefObject<HTMLImageElement | null>;
  handleImageLoad: () => void;
  children?: React.ReactNode;
}

const BottleImage: React.FC<BottleImageProps> = ({
  imageUrl,
  imageRef,
  handleImageLoad,
  children
}) => {
  return (
    <div className="relative w-full aspect-[3/4] bg-black">
      <img 
        ref={imageRef}
        src={imageUrl} 
        alt="Botella detectada" 
        className="w-full h-full object-contain"
        onLoad={handleImageLoad}
        onError={(e) => console.error("Image failed to load", e)}
      />
      {children}
    </div>
  );
};

export default BottleImage;