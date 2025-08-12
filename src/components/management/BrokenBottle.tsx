import React, { useRef, useState } from "react";
import { FaArrowLeft, FaCamera, FaTrash } from "react-icons/fa";
import { GiBrokenBottle } from "react-icons/gi";
import { Button } from "@/components/ui/Button";
import type { Inventory } from "@/core/models/inventory";

interface BrokenBottle {
  inventory?: Inventory;
  setStep: (step: number) => void;
  setPhotoFile: (file: File | string) => void;
}

export default function BrokenBottleFlow({
  inventory,
  setStep,
  setPhotoFile,
}: BrokenBottle) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<any>(null);

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhoto(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoFile(reader.result as string);
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  //  Photo and confirmation
  if (inventory) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => setStep(2)}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
        >
          <FaArrowLeft className="mr-2" />
          Back
        </button>

        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <h3 className="text-lg font-bold text-red-900 mb-2 flex items-center">
            <GiBrokenBottle className="mr-2" />
            Report Broken Bottle
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-red-700">Bottle:</span>
              <span className="font-medium text-red-900">
                {inventory.bottle?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-red-700">Brand:</span>
              <span className="font-medium text-red-900">
                {inventory.bottle?.brand}
              </span>
            </div>
          </div>
        </div>

        {/* Photo Upload */}
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6">
          <div className="text-center">
            {photo ? (
              <div className="space-y-4">
                <img
                  src={photo}
                  alt="Broken bottle"
                  className="max-w-full h-48 object-cover rounded-lg mx-auto"
                />
                <div className="flex gap-2 justify-center">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FaCamera className="mr-2" />
                    Retake Photo
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => {
                      setPhoto(null);
                    }}
                  >
                    <FaTrash className="mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <FaCamera className="text-gray-400 text-4xl mx-auto" />
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">
                    Take a photo of the damage
                  </h4>
                  <p className="text-gray-500 text-sm mb-4">
                    This helps with inventory tracking and insurance
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FaCamera className="mr-2" />
                    Take Photo
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoCapture}
          className="hidden"
        />
      </div>
    );
  }
}
