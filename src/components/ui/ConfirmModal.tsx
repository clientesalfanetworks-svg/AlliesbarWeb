import { FaExclamationTriangle } from "react-icons/fa";

export function ConfirmModal({ message, onConfirm, onCancel }: { message: string, onConfirm: () => void, onCancel: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-xs flex flex-col items-center border-2 border-yellow-300">
        <FaExclamationTriangle className="text-yellow-500 text-3xl mb-2" />
        <p className="text-yellow-900 text-center font-semibold mb-4">{message}</p>
        <div className="flex gap-3">
          <button
            className="bg-yellow-500 text-white px-4 py-2 rounded font-bold hover:bg-yellow-600 transition"
            onClick={onConfirm}
          >
            Confirm
          </button>
          <button
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded font-bold hover:bg-gray-300 transition"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}