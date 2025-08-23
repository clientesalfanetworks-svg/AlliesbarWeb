import { FaSearch } from "react-icons/fa";

interface SearchProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
}

const Search = (
    {
        value,
        onChange,
        placeholder = "Search..."
    } : SearchProps) => {
    return (
        <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaSearch className="w-4 h-4 text-gray-500" />
            </div>
            <input
                type="text"
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full pl-10 p-2.5"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    )
}

export default Search;