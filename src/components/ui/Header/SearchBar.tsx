import { FaSearch } from 'react-icons/fa';

export default function SearchBar() {
  return (
    <div className="relative hidden md:flex flex-1 mx-10 max-w-md">
      <input
        type="text"
        placeholder="Search inventory..."
        className="w-full rounded-full bg-primary-700 px-4 py-2 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
      <FaSearch className="absolute left-3 top-3 text-gray-400" />
    </div>
  );
}