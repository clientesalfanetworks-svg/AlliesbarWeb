import { bottleTypes, type Bottle } from "@/core/models/bottle";
import { useState } from "react";
import { FaWineBottle, FaTag, FaBarcode } from "react-icons/fa";
import { MdLiquor } from "react-icons/md";

interface BottleCardProps {
  bottle: Bottle;
  onClick?: () => void;
}

export default function BottleCard({ bottle, onClick }: BottleCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const {
    photo,
    name,
    brand,
    type,
    category,
    milliliters,
    retailPrice,
    cost,
    // countryOfOrigin,
    // height,
    // productionDate,
    barcode,
  } = bottle;

  return (
    <div
      className="group relative bg-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-accent/30 transform hover:scale-[1.02] cursor-pointer"
      onClick={onClick}
    >
      {/* Image Container responsive */}
      <div
        className="relative h-32 sm:h-40 md:h-48 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {photo && !imageError ? (
          <img
            src={photo}
            alt={name}
            className={`h-24 sm:h-32 md:h-40 w-auto object-contain transition-transform duration-500 ${
              isHovered ? "scale-125" : "scale-100"
            }`}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex flex-col items-center text-gray-400">
            <FaWineBottle className="text-3xl sm:text-4xl md:text-6xl mb-1 sm:mb-2" />
            <span className="text-xs sm:text-sm font-medium">
              Without image
            </span>
          </div>
        )}
      </div>

      {/* Content responsive */}
      <div className="p-2 sm:p-3 md:p-4">
        {/* Brand y Category */}
        <div className="flex items-center justify-between mb-1 sm:mb-2">
          <div className="flex items-center min-w-0 flex-1">
            <FaTag className="text-accent mr-1 sm:mr-2 text-xs sm:text-sm flex-shrink-0" />
            <span className="text-xs font-medium text-accent uppercase tracking-wide truncate">
              {brand}
            </span>
          </div>
          <span className="text-xs bg-gray-100 text-gray-600 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full whitespace-nowrap ml-2">
            {category}
          </span>
        </div>

        {/* Name */}
        <h3 className="text-sm sm:text-base md:text-lg font-bold text-navy-700 mb-1 line-clamp-2 group-hover:text-accent transition-colors leading-tight">
          {name}
        </h3>

        {/* Type & Volume */}
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <span className="text-xs sm:text-sm text-secondary font-medium truncate flex-1 mr-2">
            {bottleTypes[type]}
          </span>
          <div className="flex items-center text-xs text-secondary whitespace-nowrap">
            <MdLiquor className="mr-1" />
            {milliliters}ml
          </div>
        </div>

        {/* Price & Cost */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-lg sm:text-xl md:text-2xl font-bold text-navy-700">
              ${retailPrice}
            </span>
            <span className="text-xs sm:text-sm text-gray-500">
              Cost: ${cost}
            </span>
          </div>
          <div className="text-right ml-2">
            <div className="text-xs text-gray-500 flex items-center">
              <FaBarcode className="mr-1" />
              <span className="truncate max-w-[60px] sm:max-w-[80px]">
                {barcode}
              </span>
            </div>
          </div>
        </div>

        {/* Hover action indicator */}
        <div className="mt-2 sm:mt-3 text-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-xs text-accent font-medium">
            Click to show details
          </span>
        </div>
      </div>
    </div>
  );
}
