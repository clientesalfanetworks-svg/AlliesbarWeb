import { FaMoneyBillAlt, FaCalendarAlt, FaClock, FaCreditCard } from "react-icons/fa";

interface Client {
  method_payment?: string;
  date_payment?: string;
  validity_date?: string;
  validity_time?: string;
  [k: string]: any;
}

interface Props {
  client?: Client | null;
}

const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "Not specified");

export default function ClientInfoSection({ client }: Props) {
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg text-white mr-3">
            <FaCreditCard className="text-xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Client / Payment Info</h2>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaMoneyBillAlt />
            </div>
            <p className="font-semibold text-gray-700">Payment Method</p>
          </div>
          <p className="text-gray-800 bg-white py-2 px-3 rounded-md border border-gray-200 font-medium">
            {client?.method_payment ?? "Not specified"}
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaCalendarAlt />
            </div>
            <p className="font-semibold text-gray-700">Payment Date</p>
          </div>
          <p className="text-gray-800 bg-white py-2 px-3 rounded-md border border-gray-200 font-medium">
            {fmtDate(client?.date_payment)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaCalendarAlt />
            </div>
            <p className="font-semibold text-gray-700">Validity Date</p>
          </div>
          <p className="text-gray-800 bg-white py-2 px-3 rounded-md border border-gray-200 font-medium">
            {fmtDate(client?.validity_date)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaClock />
            </div>
            <p className="font-semibold text-gray-700">Validity Time</p>
          </div>
          <p className="text-gray-800 bg-white py-2 px-3 rounded-md border border-gray-200 font-medium">
            {client?.validity_time ?? "Not specified"}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 pt-2 text-center">
        <p className="text-xs text-gray-500">Client payment data from associated client record.</p>
      </div>
    </div>
  );
}