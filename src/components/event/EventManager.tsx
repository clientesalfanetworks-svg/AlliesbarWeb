import React, { useState, useEffect } from "react";
import { useEventManager } from "@/hooks/useEventManager";
import EventHeader from "./EventHeader";
import EventSearch from "./EventSearch";
import EventDetailModal from "./EventDetailModal";
import EventFormModal from "./EventFormModal";
import { type Event, StatusEvent } from "@/core/models/event";
import { FaPlus, FaCalendarAlt, FaClock, FaUsers, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import Loader from "../ui/Loader";
import { Toast } from "../ui/Toast";
import DataTable from "@/components/ui/tables/DataTable";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EventGridItem from "./EventGridItem";
import ImageView from "@/components/ui/ImageView";
import { useUserData } from "@/hooks/useUserData";

const EventManager: React.FC = () => {
  const manager = useEventManager();
  const { getLogo } = useUserData();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingDeleteEvent, setPendingDeleteEvent] = useState<Event | null>(null);

  // Fetch events on component mount
  useEffect(() => {
    manager.refreshData();
  }, []);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToastMessage(message);
    setToastType(type);
  };

  const openEventDetail = (event: Event) => {
    setSelectedEvent(event);
    setIsDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setTimeout(() => setSelectedEvent(null), 300);
  };

  const openCreateModal = () => {
    setSelectedEvent(null);
    setIsEditing(false);
    setIsFormModalOpen(true);
  };

  const openEditModal = (event: Event) => {
    setSelectedEvent(event);
    setIsEditing(true);
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setTimeout(() => {
      setSelectedEvent(null);
      setIsEditing(false);
    }, 300);
  };

  const handleCreateOrUpdateEvent = async (data: any) => {
    setFormLoading(true);
    try {
      if (isEditing && selectedEvent) {
        await manager.updateEvent(selectedEvent.id, data);
        showToast("Event updated successfully");
      } else {
        await manager.createEvent(data);
        showToast("Event created successfully");
      }
    } catch (error) {
      console.error("Error saving event:", error);
      showToast(isEditing ? "Failed to update event" : "Failed to create event", "error");
    } finally {
      setFormLoading(false);
    }
  };

  const initiateDelete = (event: Event) => {
    setPendingDeleteEvent(event);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (pendingDeleteEvent) {
      try {
        await manager.deleteEvent(pendingDeleteEvent.id);
        showToast("Event deleted successfully");
      } catch (error) {
        console.error("Error deleting event:", error);
        showToast("Failed to delete event", "error");
      }
    }
    setIsConfirmOpen(false);
    setPendingDeleteEvent(null);
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return new Intl.DateTimeFormat('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: '2-digit' 
      }).format(date);
    } catch (e) {
      return dateStr;
    }
  };

  const getStatusClass = (status: string) => {
    return status === StatusEvent.OPEN 
      ? "bg-green-100 text-green-800" 
      : "bg-gray-100 text-gray-800";
  };

  const columns = [
    { key: "id", title: "ID", width: "60px" },
    {
      key: "event",
      title: "Event",
      render: (item: Event) => (
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-md bg-accent bg-opacity-10 flex items-center justify-center overflow-hidden">
            {getLogo() ? (
              <ImageView
                src={getLogo() as string}
                alt={item.type || "Event"}
                className="h-10 w-10 object-cover rounded-md"
              />
            ) : (
              <FaCalendarAlt className="text-accent" />
            )}
          </div>
          <div className="ml-3">
            <div className="text-sm font-medium text-gray-900">
              {item.type || "Unnamed Event"}
            </div>
            <div className="text-xs text-gray-500 flex items-center">
              <MdLocationOn className="mr-1" />
              {item.location}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "date",
      title: "Date & Time",
      render: (item: Event) => (
        <div className="space-y-1">
          <div className="flex items-center">
            <FaCalendarAlt className="text-gray-400 mr-1.5" size={12} />
            <span>{formatDate(item.date)}</span>
          </div>
          <div className="flex items-center">
            <FaClock className="text-gray-400 mr-1.5" size={12} />
            <span>{item.time}</span>
          </div>
        </div>
      ),
    },
    {
      key: "number_people",
      title: "People",
      render: (item: Event) => (
        <div className="flex items-center">
          <FaUsers className="text-gray-400 mr-2" />
          <span>{item.number_people}</span>
        </div>
      ),
      width: "80px",
    },
    {
      key: "status",
      title: "Status",
      render: (item: Event) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClass(item.status)}`}>
          {item.status}
        </span>
      ),
      width: "100px",
    },
    {
      key: "actions",
      title: "",
      width: "120px",
      render: (item: Event) => (
        <div className="flex justify-end space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEventDetail(item);
            }}
            className="text-accent hover:text-accent-dark p-1.5"
            title="View details"
          >
            <FaEye />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(item);
            }}
            className="text-gray-600 hover:text-gray-800 p-1.5"
            title="Edit event"
          >
            <FaEdit />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              initiateDelete(item);
            }}
            className="text-red-500 hover:text-red-700 p-1.5"
            title="Delete event"
          >
            <FaTrash />
          </button>
        </div>
      ),
    },
  ];

  const renderGridItem = (item: Event) => (
    <div key={item.id}>
      <EventGridItem
        item={item}
        formatDate={formatDate}
        getStatusClass={getStatusClass}
        onDelete={initiateDelete}
        onEdit={openEditModal}
        onView={openEventDetail}
      />
    </div>
  );

  if (manager.isLoading && manager.events.length === 0) {
    return <Loader />;
  }

  if (manager.error && manager.events.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{manager.error}</p>
        <button
          onClick={manager.refreshData}
          className="px-4 py-2 bg-accent text-white rounded-md hover:bg-accent-dark transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          duration={2000}
          onClose={() => setToastMessage(null)}
        />
      )}

      <div className="border-b border-gray-200">
        <div className="p-4 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex-1 mb-3 sm:mb-0">
            <EventHeader
              filteredCount={manager.filteredCount}
              totalCount={manager.totalCount}
            />
          </div>

          <div>
            <button
              onClick={openCreateModal}
              className="flex items-center px-3 py-2 rounded-md bg-accent text-white hover:bg-accent-dark transition-all"
            >
              <FaPlus className="mr-2" />
              New Event
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 border-b border-gray-200">
        <EventSearch
          searchTerm={manager.searchTerm}
          setSearchTerm={manager.setSearchTerm}
          statusFilter={manager.statusFilter}
          setStatusFilter={manager.setStatusFilter}
          typeFilter={manager.typeFilter}
          setTypeFilter={manager.setTypeFilter}
          dateFromFilter={manager.dateFromFilter}
          setDateFromFilter={manager.setDateFromFilter}
          dateToFilter={manager.dateToFilter}
          setDateToFilter={manager.setDateToFilter}
          sortOption={manager.sortOption}
          setSortOption={manager.setSortOption}
          eventTypes={manager.eventTypes}
        />
      </div>

      <div className="p-4">
        {manager.events.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-gray-500 text-lg mb-4">No events found matching your search criteria.</p>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center px-4 py-2 rounded-md bg-accent text-white hover:bg-accent-dark transition-all"
            >
              <FaPlus className="mr-2" />
              Create your first event
            </button>
          </div>
        ) : (
          <DataTable
            data={manager.events}
            columns={columns}
            pagination={{
              totalItems: manager.totalCount || 0,
              itemsPerPage: manager.itemsPerPage,
              currentPage: manager.currentPage,
              totalPages: manager.totalPages,
              hasNextPage: manager.currentPage < manager.totalPages,
              hasPreviousPage: manager.currentPage > 1,
            }}
            loading={manager.isLoading}
            error={manager.error || undefined}
            onPageChange={(page) => manager.setCurrentPage(page)}
            actionColumn={false}
            initialViewMode={manager.viewType}
            onViewModeChange={mode => manager.setViewType(mode)}
            summaryData={[
              { title: "Total Events", value: manager.totalCount || 0 },
              { 
                title: "Open Events", 
                value: manager.events.filter(e => e.status === StatusEvent.OPEN).length,
                color: "text-green-600"
              },
              { 
                title: "Closed Events", 
                value: manager.events.filter(e => e.status === StatusEvent.CLOSED).length,
                color: "text-gray-600"
              },
            ]}
            onRowClick={openEventDetail}
            renderGridItem={renderGridItem}
          />
        )}
      </div>

      <EventDetailModal
        isOpen={isDetailModalOpen}
        onClose={closeDetailModal}
        event={selectedEvent}
      />

      <EventFormModal
        isOpen={isFormModalOpen}
        onClose={closeFormModal}
        onSubmit={handleCreateOrUpdateEvent}
        initialValues={selectedEvent || undefined}
        isEditing={isEditing}
        loading={formLoading}
      />

      <ConfirmDialog 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        message={pendingDeleteEvent ? `Are you sure you want to delete event "${pendingDeleteEvent.type}"?` : ""}
      />
    </div>
  );
};

export default EventManager;
