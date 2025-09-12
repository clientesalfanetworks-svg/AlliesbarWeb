
interface Props {
  open: boolean;
  labelsLoading: boolean;
  labelsToPrint: any[];
  createdInventoryIds: number[];
  onPrint: () => void;
  onClose: () => void;
}

export default function PrintLabelsModal({ open, labelsLoading, labelsToPrint, createdInventoryIds, onPrint, onClose }: Props) {
  if (!open) return null;
  const readyCount = labelsToPrint.filter((l) => l && l.inventory).length;
  const allLoaded = readyCount === createdInventoryIds.length;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
        <h3 className="text-lg font-bold mb-2">Print label?</h3>
        <p className="mb-4 text-gray-600">
          Do you want to print the label{createdInventoryIds.length > 1 ? "s" : ""} for the newly created inventory?
        </p>
        {labelsLoading ? (
          <div className="mb-4 text-center text-gray-500">Loading labels...</div>
        ) : allLoaded ? (
          <div className="flex flex-col gap-2 mb-4">
            <button className="px-4 py-2 rounded bg-navy-700 text-white hover:bg-navy-800 cursor-pointer font-semibold" onClick={onPrint}>Print</button>
          </div>
        ) : (
          <div className="mb-4 text-center text-red-500">Could not load all labels.</div>
        )}
        <div className="flex justify-end gap-2">
          <button className="px-4 py-2 rounded bg-gray-200 text-gray-700 hover:bg-gray-300" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}