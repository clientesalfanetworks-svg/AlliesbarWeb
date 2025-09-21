import React, { useRef, useEffect } from "react";
import { type Event } from "@/core/models/event";
import { FaTimes, FaCalendarAlt, FaClock, FaUsers, FaMapMarkerAlt, FaRegCopy } from "react-icons/fa";

interface EventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event | null;
}

const statusColors = {
  OPEN: "bg-green-100 text-green-800",
  CLOSED: "bg-gray-100 text-gray-800",
} as Record<string, string>;

const formatDateDisplay = (d?: string | null) => {
  if (!d) return "";
  // aceptar ISO con T o YYYY-MM-DD
  const dateOnly = d.includes("T") ? d.split("T")[0] : d;
  const dt = new Date(dateOnly);
  if (isNaN(dt.getTime())) return dateOnly;
  return dt.toLocaleDateString();
};

const EventDetailModal: React.FC<EventDetailModalProps> = ({ isOpen, onClose, event }) => {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  const copyToClipboard = async (text?: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      // pequeño feedback visual podría añadirse (toast), aquí solo console
      console.debug("Copied:", text);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  if (!isOpen || !event) return null;

  const badgeClasses = statusColors[event.status] ?? "bg-gray-100 text-gray-800";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div
        ref={contentRef}
        className="bg-white rounded-lg shadow-2xl w-full max-w-2xl transform transition-all animate-fadeIn flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <FaCalendarAlt className="text-xl" />
            <div>
              <h3 className="text-lg font-bold">
                {event.type || "Event Details"}
              </h3>
              <p className="text-sm opacity-75">
                {event.location || "No location"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${badgeClasses}`}>
              {event.status}
            </span>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
              aria-label="Close"
            >
              <FaTimes size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main column */}
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-2">{event.type}</h2>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <FaCalendarAlt className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Date</div>
                    <div className="text-gray-800">{formatDateDisplay(event.date)}</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaClock className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Time</div>
                    <div className="text-gray-800">{event.time || "-"}</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaUsers className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">People</div>
                    <div className="text-gray-800">{event.number_people ?? 0} people</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaMapMarkerAlt className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Location</div>
                    <div className="text-gray-800">{event.location || "-"}</div>
                  </div>
                </div>
              </div>

              {/* Optional description area (if you have more fields later) */}
              <div className="mt-6">
                {/* Placeholder for additional details */}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="bg-gray-50 p-4 rounded-lg shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-sm text-gray-700">Event Information</h4>
              </div>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">ID</span>
                    <button
                      onClick={() => copyToClipboard(String(event.id))}
                      title="Copy event ID"
                      className="p-1 rounded hover:bg-gray-200 transition"
                      aria-label="Copy event id"
                    >
                      <FaRegCopy className="text-gray-500" />
                    </button>
                  </div>
                  <div className="font-medium">{event.id}</div>
                </div>

                <div className="flex items-center justify-between pt-3">
                  <div className="flex items-center gap-2 text-gray-500">
                    <span>Creator</span>
                  </div>
                  <div className="font-medium">User #{event.id_user}</div>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t flex justify-end gap-3">
          <button
            type="button"
            className="inline-flex justify-center rounded-md border border-transparent bg-gray-200 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventDetailModal;