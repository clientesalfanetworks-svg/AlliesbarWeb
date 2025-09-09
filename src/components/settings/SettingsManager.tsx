import React, { useEffect, useState } from "react";
import { useConfigurations } from "@/context/ConfigurationContext";
import DataTable from "@/components/ui/tables/DataTable";
import Loader from "@/components/ui/Loader";
import { Toast } from "@/components/ui/Toast";
import SettingsFormModal from "./SettingsFormModal";
import SettingsDetailModal from "./SettingsDetailModal";
import { FaEye, FaEdit } from "react-icons/fa";

const SettingsManager: React.FC = () => {
  const ctx = useConfigurations();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [selected, setSelected] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    ctx.fetchConfigurations();
  }, []);

  useEffect(() => {
    if (ctx.successMessage) {
      setToastType("success");
      setToastMessage(ctx.successMessage);
      setTimeout(() => ctx.clearMessages(), 1500);
    }
    if (ctx.error) {
      setToastType("error");
      setToastMessage(ctx.error);
      setTimeout(() => ctx.clearMessages(), 2000);
    }
  }, [ctx.successMessage, ctx.error]);

  const openEdit = (id: number) => {
    setSelected(id);
    setIsFormOpen(true);
  };

  const openDetail = (id: number) => {
    setSelected(id);
    ctx.fetchConfiguration(id);
    setIsDetailOpen(true);
  };

  const closeForm = () => setIsFormOpen(false);
  const closeDetail = () => setIsDetailOpen(false);

  const handleSubmit = async (payload: any) => {
    if (selected == null) {
      setToastType("error");
      setToastMessage("No configuration selected to update");
      setTimeout(() => setToastMessage(null), 2000);
      return;
    }

    setFormLoading(true);
    try {
      await ctx.updateConfiguration(selected, payload);
    } catch (err) {
      // error handled in context
    } finally {
      setFormLoading(false);
      setIsFormOpen(false);
    }
  };

  const columns = [
    { key: "id", title: "ID", width: "60px" },
    {
      key: "beverage_tax",
      title: "Beverage Tax",
      render: (c: any) => <div>{c.beverage_tax}</div>,
    },
    {
      key: "stock",
      title: "Stock",
      render: (c: any) => <div>{c.stock}</div>,
      width: "100px",
    },
    {
      key: "name_label",
      title: "Name Label",
      render: (c: any) => <div>{c.name_label}</div>,
    },
    {
      key: "message_sale",
      title: "Sale Message",
      render: (c: any) => <div className="truncate max-w-xs">{c.message_sale}</div>,
    },
    {
      key: "actions",
      title: "",
      width: "140px",
      render: (c: any) => (
        <div className="flex justify-end space-x-2">
          <button
            onClick={(e) => { e.stopPropagation(); openDetail(c.id); }}
            className="text-accent hover:text-accent-dark p-1.5"
            title="View"
          >
            <FaEye />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); openEdit(c.id); }}
            className="text-gray-600 hover:text-gray-800 p-1.5"
            title="Edit"
          >
            <FaEdit />
          </button>
        </div>
      ),
    },
  ];

  if (ctx.loading && ctx.configurations.length === 0) return <Loader />;

  return (
    <div className="bg-white rounded-lg shadow-md">
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} duration={2000} onClose={() => setToastMessage(null)} />
      )}

      <div className="border-b border-gray-200 p-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Edit application configuration (defaults provided on client creation)</p>
        </div>

        <div>
          {/* Se eliminó la opción de crear nueva configuración */}
        </div>
      </div>

      <div className="p-4">
        <DataTable
          data={ctx.configurations}
          columns={columns}
          loading={ctx.loading}
          error={ctx.error || undefined}
          actionColumn={false}
          showDefaultViewButton={false}
          viewMode="list"
          showViewToggle={false}
          pagination={undefined}
          onRowClick={(row: any) => openDetail(row.id)}
        />
      </div>

      <SettingsFormModal
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={handleSubmit}
        initialValues={selected ? ctx.configurations.find(c => c.id === selected) : undefined}
        loading={formLoading}
      />

      <SettingsDetailModal
        isOpen={isDetailOpen}
        onClose={closeDetail}
        configuration={ctx.selected ?? null}
      />
    </div>
  );
};

export default SettingsManager;