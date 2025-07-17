import { useState } from "react";

interface StationModalProps {
  onClose: () => void;
  onSave: (data: any) => void;
  initialData?: any;
}

export function StationModal({ onClose, onSave, initialData }: StationModalProps) {
  const [type, setType] = useState(initialData?.type || "");
  const [shedule, setShedule] = useState(initialData?.shedule || "");
  const [days_attention, setDaysAttention] = useState(initialData?.days_attention || "");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-navy-900 mb-4">
          {initialData ? "Edit Station" : "Add Station"}
        </h2>
        <form
          onSubmit={e => {
            e.preventDefault();
            onSave({
              type,
              shedule,
              days_attention,
              ...(initialData?.id ? { id: initialData.id } : {})
            });
          }}
          className="flex flex-col gap-4"
        >
          <input
            className="border border-navy-100 rounded px-3 py-2 focus:outline-none focus:border-navy-700"
            placeholder="Type"
            value={type}
            onChange={e => setType(e.target.value)}
            required
          />
          <input
            className="border border-navy-100 rounded px-3 py-2 focus:outline-none focus:border-navy-700"
            placeholder="Shedule"
            value={shedule}
            onChange={e => setShedule(e.target.value)}
            required
          />
          <input
            className="border border-navy-100 rounded px-3 py-2 focus:outline-none focus:border-navy-700"
            placeholder="Days of Attention"
            value={days_attention}
            onChange={e => setDaysAttention(e.target.value)}
            required
          />
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-navy-700 text-white px-4 py-2 rounded hover:bg-navy-800 transition font-bold"
            >
              {initialData ? "Save Changes" : "Create Station"}
            </button>
            <button
              type="button"
              className="bg-gray-100 text-navy-700 px-4 py-2 rounded hover:bg-gray-200 transition"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
