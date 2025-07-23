import type { ReactNode } from "react";

export interface TableColumn<T> {
  header: string | ReactNode;
  field: string;
  render?: (item: T, index: number) => ReactNode;
  sortable?: boolean;
  width?: string;
  className?: string;
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (item: T, index: number) => string | number;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (field: string) => void;
  emptyMessage?: string | ReactNode;
  tableClassName?: string;
  headerClassName?: string;
  rowClassName?: (item: T, index: number) => string;
  onRowClick?: (item: T) => void;
  isLoading?: boolean;
}

function Table<T>({
  data,
  columns,
  keyExtractor,
  sortField,
  sortDirection,
  onSort,
  emptyMessage = "No data available",
  tableClassName = "min-w-full divide-y divide-gray-200",
  headerClassName = "bg-gray-50",
  rowClassName,
  onRowClick,
  isLoading
}: TableProps<T>) {

  // Renderiza el icono de ordenamiento
  const renderSortIcon = (field: string) => {
    if (!sortField || sortField !== field) {
      return (
        <svg className="ml-1 w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
          <path d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" />
          <path fillRule="evenodd" d="M10 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1z" clipRule="evenodd" />
        </svg>
      );
    }
    return sortDirection === 'asc' ? (
      <svg className="ml-1 w-3 h-3 text-accent" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
      </svg>
    ) : (
      <svg className="ml-1 w-3 h-3 text-accent" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
    );
  };

  // Renderiza el encabezado de la tabla
  const renderHeader = (column: TableColumn<T>, index: number) => {
    const baseClassName = "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider";
    const className = column.className ? `${baseClassName} ${column.className}` : baseClassName;
    
    if (column.sortable && onSort) {
      return (
        <th 
          key={`th-${index}`} 
          scope="col" 
          className={className}
          style={column.width ? { width: column.width } : undefined}
        >
          <button 
            className="flex items-center focus:outline-none" 
            onClick={() => onSort(column.field)}
          >
            {column.header} {renderSortIcon(column.field)}
          </button>
        </th>
      );
    }

    return (
      <th 
        key={`th-${index}`} 
        scope="col" 
        className={className}
        style={column.width ? { width: column.width } : undefined}
      >
        {column.header}
      </th>
    );
  };

  // Renderiza una celda
  const renderCell = (item: T, column: TableColumn<T>, index: number) => {
    const baseClassName = "px-6 py-4 whitespace-nowrap";
    const className = column.className ? `${baseClassName} ${column.className}` : baseClassName;

    return (
      <td key={`td-${column.field}-${index}`} className={className}>
        {column.render 
          ? column.render(item, index) 
          // @ts-ignore - Accedemos dinámicamente al campo
          : item[column.field] !== undefined
            // @ts-ignore
            ? item[column.field]
            : null}
      </td>
    );
  };

  // Renderiza las filas de la tabla
  const renderRows = () => {
    if (isLoading) {
      return (
        <tr>
          <td colSpan={columns.length} className="px-6 py-4 text-center">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent"></div>
            </div>
          </td>
        </tr>
      );
    }

    if (data.length === 0) {
      return (
        <tr>
          <td colSpan={columns.length} className="px-6 py-8 text-center text-sm text-gray-500">
            {emptyMessage}
          </td>
        </tr>
      );
    }

    return data.map((item, index) => {
      const key = keyExtractor(item, index);
      const baseClassName = "hover:bg-gray-50 transition-colors duration-150";
      const className = rowClassName 
        ? `${baseClassName} ${rowClassName(item, index)}` 
        : baseClassName;

      return (
        <tr 
          key={key} 
          className={className}
          onClick={onRowClick ? () => onRowClick(item) : undefined}
          style={onRowClick ? { cursor: 'pointer' } : undefined}
        >
          {columns.map((column, colIndex) => renderCell(item, column, colIndex))}
        </tr>
      );
    });
  };

  return (
    <div className="overflow-x-auto shadow border-b border-gray-200 rounded-lg">
      <table className={tableClassName}>
        <thead className={headerClassName}>
          <tr>
            {columns.map((column, index) => renderHeader(column, index))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {renderRows()}
        </tbody>
      </table>
    </div>
  );
}

export default Table;