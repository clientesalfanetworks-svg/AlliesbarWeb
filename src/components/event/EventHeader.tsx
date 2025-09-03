import React from "react";

interface EventHeaderProps {
  filteredCount: number;
  totalCount: number;
}

const EventHeader: React.FC<EventHeaderProps> = ({ filteredCount, totalCount }) => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Events</h1>
      <p className="text-sm text-gray-500 mt-1">
        {filteredCount === totalCount
          ? `Showing all ${totalCount} events`
          : `Showing ${filteredCount} of ${totalCount} events`}
      </p>
    </div>
  );
};

export default EventHeader;