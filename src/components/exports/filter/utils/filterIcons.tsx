import {
  FaSearch,
  FaFileAlt,
  FaTag,
  FaInfoCircle,
  FaUser,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUsers,
} from "react-icons/fa";
import { MdOutlineRemoveCircleOutline } from "react-icons/md";

export const iconForFilter = (key: string) => {
  switch (key) {
    case "search":
      return <FaSearch className="w-3 h-3 text-slate-600" />;
    case "invoice_number":
      return <FaFileAlt className="w-3 h-3 text-slate-600" />;
    case "category":
    case "type":
      return <FaTag className="w-3 h-3 text-slate-600" />;
    case "status":
      return <FaInfoCircle className="w-3 h-3 text-slate-600" />;
    case "client":
    case "clientId":
    case "id_user":
      return <FaUser className="w-3 h-3 text-slate-600" />;
    case "date":
    case "discharge_date":
    case "discharge_date_end":
    case "dateFrom":
    case "dateTo":
      return <FaCalendarAlt className="w-3 h-3 text-slate-600" />;
    case "location":
      return <FaMapMarkerAlt className="w-3 h-3 text-slate-600" />;
    case "number_people":
      return <FaUsers className="w-3 h-3 text-slate-600" />;
    case "abandoned":
      return <MdOutlineRemoveCircleOutline className="w-3 h-3 text-red-600" />;
    default:
      return <FaTag className="w-3 h-3 text-slate-600" />;
  }
};