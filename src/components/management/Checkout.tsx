import { FaArrowLeft, FaCheckCircle, FaSpinner } from "react-icons/fa";
import { useInventories } from "@/context/InventoryContext";
import { Button } from "@/components/ui/Button";
import { StatusInventory, type Inventory } from "@/core/models/inventory";
import { useState } from "react";

interface CheckoutFlowProps {
  inventory: Inventory;
  onSuccess: (actionType: "checkout" | "courtesy") => void;
  onBack: () => void;
  step: number;
  setStep: (step: number) => void;
  onSetActionType: (actionType: "checkout" | "courtesy") => void; // Nueva prop
  actionType?: "checkout" | "courtesy" | null;
}

export default function CheckoutFlow({
  inventory,
  onSuccess,
  onBack,
  step,
  setStep,
  actionType,
  onSetActionType,
}: CheckoutFlowProps) {
  const { checkoutInventory, courtesyInventory } = useInventories();
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [loadingCourtesy, setLoadingCourtesy] = useState(false);

  const handleCheckout = async () => {
    onSetActionType("checkout");
    setLoadingCheckout(true);
    try {
      await checkoutInventory(inventory.id);
      setStep(3);
      setTimeout(() => {
        onSuccess("checkout");
      }, 2000);
    } catch (error) {
      console.error("Checkout failed:", error);
    } finally {
      setLoadingCheckout(false);
    }
  };

  const handleCourtesy = async () => {
    onSetActionType("courtesy");
    setLoadingCourtesy(true);
    try {
      await courtesyInventory(inventory.id);
      setStep(3);
      setTimeout(() => {
        onSuccess("courtesy");
      }, 2000);
    } catch (error) {
      console.error("Courtesy failed:", error);
    } finally {
      setLoadingCourtesy(false);
    }
  };

  if (step === 3) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <FaCheckCircle className="text-6xl mx-auto mb-4 text-green-500 animate-bounce" />
          <h3 className="text-xl font-bold mb-2 text-green-700">
            {actionType === "checkout"
              ? "Checkout Successful!"
              : actionType === "courtesy"
                ? "Courtesy Recorded!"
                : "Operation Successful!"}
          </h3>
          <p className="text-gray-600">
            {actionType === "checkout"
              ? "The bottle has been checked out from inventory"
              : actionType === "courtesy"
                ? "The bottle has been marked as courtesy and removed from inventory"
                : "The operation completed successfully"}
          </p>
        </div>
        <div className="border rounded-lg p-4 bg-green-50 border-green-200">
          <p className="text-sm text-green-800">
            <strong>{inventory.bottle?.name}</strong>{" "}
            {actionType === "checkout"
              ? "is now checked out"
              : actionType === "courtesy"
                ? "marked as courtesy"
                : "operation completed"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-[70vw]">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex text-primary items-center text-gray-600 hover:text-gray-800 transition-colors"
      >
        <FaArrowLeft className="mr-2" />
        Back to options
      </button>

      {/* Bottle Info */}
      <div className="bg-white border border-blue-200 rounded-xl p-4">
        <h3 className="text-lg font-bold text-blue-900 mb-2">
          Bottle Information
        </h3>
        <div className="space-y-2">
         <div className="">
          {inventory.bottle.photo ? (
            <img
              src={inventory.bottle.photo}
              alt={inventory.bottle?.name || "Bottle"}
              className="mx-auto max-h-40 object-contain"
              onError={(e) => {
                // Si la imagen falla, muestra el ícono
                (e.currentTarget as HTMLImageElement).style.display = "none";
                const nextSibling = e.currentTarget.nextElementSibling as HTMLElement;
                if (nextSibling) nextSibling.style.display = "block";
              }}
            />
          ) : null}

          {(!inventory.bottle.photo || inventory.bottle.photo === "") && (
            <div className="flex justify-center items-center h-40">
              <FaWineBottle className="text-6xl text-blue-200" />
            </div>
          )}
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Bottle:</span>
            <span className="font-medium text-blue-900">
              {inventory.bottle?.name}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Brand:</span>
            <span className="font-medium text-blue-900">
              {inventory.bottle?.brand}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Current Status:</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {StatusInventory[inventory.status].replace("_", " ")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Station:</span>
            <span className="font-medium text-blue-900">
              {inventory.station.type || "N/A"}
            </span>
          </div>
        </div>
      </div>

      {/* Confirm Buttons */}
      <Button
        type="button"
        variant="primary"
        size="lg"
        loading={loadingCheckout}
        onClick={handleCheckout}
        className="w-full"
        disabled={loadingCheckout || loadingCourtesy}
      >
        {loadingCheckout ? (
          <>
            <FaSpinner className="animate-spin mr-2" />
            Processing Checkout...
          </>
        ) : (
          "Confirm Checkout"
        )}
      </Button>

      {inventory.status === "NEW" && (
        <Button
          type="button"
          variant="secondary"
          size="lg"
          loading={loadingCourtesy}
          onClick={handleCourtesy}
          className="w-full"
          disabled={loadingCheckout || loadingCourtesy}
        >
          {loadingCourtesy ? (
            <>
              <FaSpinner className="animate-spin mr-2" />
              Processing Courtesy...
            </>
          ) : (
            "Mark as Courtesy"
          )}
        </Button>
      )}
    </div>
  );
}
