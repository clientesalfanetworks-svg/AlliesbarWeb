import type { ViewType } from "@/lib/constants/ui";
import { FaThLarge, FaThList } from "react-icons/fa";

interface ViewModeProps {
    viewType: string;
    setViewType: (type: ViewType) => void;
}

const ViewMode = ({
    viewType,
    setViewType
}: ViewModeProps) => {
    return (
         <div className="flex space-x-2">
                <button
                  onClick={() => setViewType('grid')}
                  className={`p-2 rounded-md ${
                    viewType === 'grid' 
                      ? 'bg-accent text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title="Grid view"
                >
                  <FaThLarge />
                </button>
                <button
                  onClick={() => setViewType('list')}
                  className={`p-2 rounded-md ${
                    viewType === 'list' 
                      ? 'bg-accent text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title="List view"
                >
                  <FaThList />
                </button>
              </div>
    )
}

export default ViewMode;