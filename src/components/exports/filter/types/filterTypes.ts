import type { Station } from "@/core/models/station";

export interface BaseFilterProps {
  currentFilters: any;
  onFilterChange: (filterUpdates: any) => void;
  isLoading: boolean;
  searchInput: string;
  setSearchInput: (value: string) => void;
}

export interface DateRangeFilterProps extends BaseFilterProps {
  dateRange: { start?: Date; end?: Date };
  onDateRangeChange: (start?: Date, end?: Date) => void;
}

export interface StationFilterProps extends BaseFilterProps {
  stations: Station[];
}