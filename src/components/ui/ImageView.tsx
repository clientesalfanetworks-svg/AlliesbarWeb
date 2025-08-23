import api from "@/services/config/apiConfig";
import { useEffect, useState } from "react";
import { IoImageOutline } from "react-icons/io5";

interface Props {
  src: string | null;
  alt: string;
  className?: string;
  isBottle?: boolean; // Nueva prop para identificar si es una botella
}

// Component for displaying images with loading and error states
const ImageView = ({
  src,
  alt,
  className = "w-full h-32 object-cover rounded-lg",
  isBottle = false,
}: Props) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState<string | null>(null);

  // Function to check if URL is external
  const isExternalUrl = (url: string): boolean => {
    return url.startsWith("http://") || url.startsWith("https://");
  };


  // Function to convert blob to data URL
  const blobToDataURL = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Function to fetch internal images
  const fetchInternalImage = async (
    photoPath: string,
  ): Promise<string | null> => {
    try {
      const response = await api.get(photoPath, {
        responseType: "blob",
      });

      const dataUrl = await blobToDataURL(response.data);
      return dataUrl;
    } catch (error) {
      console.error("Error fetching internal image:", error);
      return null;
    }
  };

  // Main function to get image URL
  const getImageUrl = async (photoPath: string): Promise<string | null> => {
    if (!photoPath) return null;

    if (isExternalUrl(photoPath)) {
      return photoPath;
    } else {
      return await fetchInternalImage(photoPath);
    }
  };

  // Load images when component mounts
  useEffect(() => {
    const loadImages = async () => {
      setLoading(true);
      setError(false);

      try {
        const urlFound = await getImageUrl(src!);
        setUrl(urlFound);
      } catch (error) {
        console.error("Error loading images:", error);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadImages();
  }, [src]);

  if (loading) {
    return (
      <div
        className={`${className} bg-gray-100 flex items-center justify-center`}
      >
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !src) {
    return (
      <div
        className={`${className} bg-gray-100 flex items-center justify-center text-gray-400`}
      >
        <div className="text-center">
          <IoImageOutline className="mx-auto text-2xl mb-1" />
          <p className="text-xs">No image available</p>
        </div>
      </div>
    );
  }

  // Para botellas, usamos object-contain para mantener la proporción
  const objectFit = isBottle ? "object-contain" : "object-cover";
  const finalClassName = className.replace("object-cover", objectFit);

  return (
    <img
      src={url!}
      alt={alt}
      className={finalClassName}
      onError={() => setError(true)}
    />
  );
};

export default ImageView;
