import { FaSpinner } from 'react-icons/fa';

interface JobStatusIndicatorProps {
  jobId: string;
  onClick: () => void;
}

export function JobStatusIndicator({ jobId, onClick }: JobStatusIndicatorProps) {
  return (
    <button 
      onClick={onClick}
      className="flex items-center gap-2 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full border border-amber-200 hover:bg-amber-100 transition-colors"
    >
      <FaSpinner className="animate-spin text-sm" />
      <span className="text-sm font-medium">Job in progress</span>
    </button>
  );
}
