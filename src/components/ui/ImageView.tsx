import { IoImageOutline } from "react-icons/io5";

interface Props {
  src: string | null;
  alt: string;
  className?: string;
  loading: boolean;
  error: boolean;
  setError: (value: React.SetStateAction<boolean>) => void;
  isBottle?: boolean; // Nueva prop para identificar si es una botella
}

// Component for displaying images with loading and error states
const ImageView = ({
  src,
  alt,
  className = "w-full h-32 object-cover rounded-lg",
  loading,
  error,
  setError,
  isBottle = false,
}: Props) => {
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
      src={src}
      alt={alt}
      className={finalClassName}
      onError={() => setError(true)}
    />
  );
};

export default ImageView;
