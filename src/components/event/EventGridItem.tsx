import React from "react";
import { type Event } from "@/core/models/event";
import { FaCalendarAlt, FaClock, FaUsers, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";

interface Props {
  item: Event;
  formatDate: (d: string) => string;
  getStatusClass: (status: string) => string;
  onDelete: (item: Event) => void;
  onEdit: (item: Event) => void;
  onView: (item: Event) => void;
}

const EventGridItem: React.FC<Props> = ({ item, formatDate, getStatusClass, onDelete, onEdit, onView }) => {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow">
      <div className="py-2 px-4 bg-gray-50">
        <div className="flex justify-between items-center">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClass(item.status)}`}>
            {item.status}
          </span>
          <span className="text-xs text-gray-500">#{item.id}</span>
        </div>
      </div>

      <div className="p-4 border-b">
        <h3 className="font-bold text-lg text-gray-800">
          {item.type}
        </h3>
        <div className="mt-3 space-y-2">
          <div className="flex items-center">
            <MdLocationOn className="text-accent mr-2 flex-shrink-0" />
            <span className="text-gray-600">{item.location}</span>
          </div>
          <div className="flex items-center">
            <FaCalendarAlt className="text-accent mr-2 flex-shrink-0" />
            <span className="text-gray-600">{formatDate(item.date)}</span>
          </div>
          <div className="flex items-center">
            <FaClock className="text-accent mr-2 flex-shrink-0" />
            <span className="text-gray-600">{item.time}</span>
          </div>
          <div className="flex items-center">
            <FaUsers className="text-accent mr-2 flex-shrink-0" />
            <span className="text-gray-600">{item.number_people} people</span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="mt-2 flex justify-end space-x-2">
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item); }}
            className="flex items-center justify-center bg-white border border-red-200 hover:bg-red-50 text-red-500 rounded-lg p-2 text-sm transition-colors"
            aria-label="Delete event"
          >
            <FaTrash />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); onEdit(item); }}
            className="flex items-center justify-center bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg p-2 text-sm transition-colors"
            aria-label="Edit event"
          >
            <FaEdit />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); onView(item); }}
            className="flex items-center justify-center bg-accent hover:bg-accent-dark text-white rounded-lg p-2 text-sm transition-colors"
            aria-label="View details"
          >
            <FaEye />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventGridItem;