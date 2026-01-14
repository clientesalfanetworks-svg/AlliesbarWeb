import { useEffect, useRef, useState } from "react";
import { FaTimes, FaEdit, FaSave, FaEye, FaUsers, FaCheck, FaTimes as FaX, FaPlus } from "react-icons/fa";
import { type Role, type Permission, getScopeColor } from "@/core/models/role";
import Tooltip from "@/components/ui/Tooltip";
import { BiShield } from "react-icons/bi";
import { useRoles } from "@/context/RoleContext";
import { getScopeIcon } from "@/lib/utils/role";
import ConfirmDialog from "../ui/ConfirmDialog";

interface Props {
    role?: Role;
    onClose: () => void;
    onSave?: (roleData: Partial<Role>) => void;
    mode?: "view" | "edit" | "create";
    title?: string;
}

const RoleDetailsModal = ({ role, onClose, onSave, mode = "view", title }: Props) => {
    const modalContentRef = useRef<HTMLDivElement>(null);
    const [currentMode, setCurrentMode] = useState(mode);
    const [editedRole, setEditedRole] = useState<Partial<Role>>(role || {
        name: "",
        description: "",
        scope: "GLOBAL" as Role["scope"],
        isActive: true,
        permissions: []
    });
    const [hasChanges, setHasChanges] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const { fetchPermissions, availablePermissions } = useRoles();

    // Estado para gestión de permisos
    const [showAddPermissions, setShowAddPermissions] = useState(false);
    const [permissionSearch, setPermissionSearch] = useState("");

    useEffect(() => {
        if (modalContentRef.current) {
            modalContentRef.current.scrollTop = 0;
        }
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            await fetchPermissions();
        };
        if (currentMode === "edit" || currentMode === "create") {
            fetchData();
        }
    }, [currentMode]);

    useEffect(() => {
        if (role) {
            setEditedRole(role);
        }
        setCurrentMode(mode);
        setHasChanges(mode === "create"); // Si es crear, ya hay cambios por defecto
    }, [role, mode]);


    const groupPermissionsByResource = (permissions: Permission[]) => {
        return permissions.reduce((acc, permission) => {
            if (!acc[permission.resource]) {
                acc[permission.resource] = [];
            }
            acc[permission.resource].push(permission);
            return acc;
        }, {} as Record<string, Permission[]>);
    };

    const handleInputChange = (field: keyof Role, value: any) => {
        setEditedRole(prev => ({ ...prev, [field]: value }));
        setHasChanges(true);
    };

    const handlePermissionToggle = (permissionId: number) => {
        setEditedRole(prev => ({
            ...prev,
            permissions: (prev.permissions || []).map(perm =>
                perm.id === permissionId ? { ...perm, isActive: !perm.isActive } : perm
            )
        }));
        setHasChanges(true);
    };

    const handleRemovePermission = (permissionId: number) => {
        setEditedRole(prev => ({
            ...prev,
            permissions: (prev.permissions || []).filter(perm => perm.id !== permissionId)
        }));
        setHasChanges(true);
    };

    const handleAddPermission = (permission: Permission) => {
        const exists = (editedRole.permissions || []).find(p => p.id === permission.id);
        if (!exists) {
            setEditedRole(prev => ({
                ...prev,
                permissions: [...(prev.permissions || []), { ...permission, isActive: true }]
            }));
            setHasChanges(true);
        }
    };

    const handleSave = () => {
        if (onSave && hasChanges) {
            onSave(editedRole);
            setHasChanges(false);
            if (currentMode !== "create") {
                setCurrentMode("view");
            }
        }
    };

    const handleClose = () => {
        if (hasChanges) {
            setShowConfirmDialog(true);
        } else {
            onClose();
        }
    };

    const toggleMode = () => {
        if (currentMode === "edit" && hasChanges) {
            setShowConfirmDialog(true);
            // setEditedRole(role || {});
            // setHasChanges(false);
            // setCurrentMode("view");
        } else {
            setCurrentMode(currentMode === "view" ? "edit" : "view");
        }
    };

    const groupedPermissions = groupPermissionsByResource(editedRole.permissions || []);
    const activePermissions = (editedRole.permissions || []).filter(p => p.isActive);

    // Filtrar permisos disponibles para agregar
    const availableToAdd = availablePermissions.filter(permission => {
        const alreadyAdded = (editedRole.permissions || []).find(p => p.id === permission.id);
        const matchesSearch = permission.action.toLowerCase().includes(permissionSearch.toLowerCase()) ||
            permission.resource.toLowerCase().includes(permissionSearch.toLowerCase()) ||
            (permission.description?.toLowerCase().includes(permissionSearch.toLowerCase()) || false);
        return !alreadyAdded && matchesSearch;
    });

    const isCreateMode = currentMode === "create";
    const isEditMode = currentMode === "edit" || currentMode === "create";

    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-gray-800 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
                    <div className="flex items-center space-x-3">
                        {editedRole.scope && getScopeIcon(editedRole.scope)}
                        <div>
                            <h3 className="text-lg font-bold">
                                {title || (isCreateMode ? "Create New Role" : `${currentMode === "edit" ? "Edit" : "View"} Role: ${editedRole.name}`)}
                            </h3>
                            <div className="flex items-center space-x-2 text-sm text-gray-300">
                                {editedRole.scope && (
                                    <>
                                        <span className={`px-2 py-1 rounded text-xs font-medium border ${getScopeColor(editedRole.scope)}`}>
                                            {editedRole.scope}
                                        </span>
                                        <span>•</span>
                                    </>
                                )}
                                <span>{activePermissions.length} active permissions</span>
                                {hasChanges && (
                                    <>
                                        <span>•</span>
                                        <span className="text-yellow-400">
                                            {isCreateMode ? "New role" : "Unsaved changes"}
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        {!isCreateMode && onSave && (
                            <Tooltip text={currentMode === "view" ? "Edit role" : "Cancel editing"}>
                                <button
                                    onClick={toggleMode}
                                    className="p-2 hover:bg-gray-700 rounded-lg transition-colors hover:cursor-pointer"
                                >
                                    {currentMode === "view" ? <FaEdit /> : <FaEye />}
                                </button>
                            </Tooltip>
                        )}

                        {isEditMode && onSave && (
                            <Tooltip text={isCreateMode ? "Create role" : "Save changes"}>
                                <button
                                    onClick={handleSave}
                                    disabled={!hasChanges || !editedRole.name?.trim()}
                                    className={`p-2 rounded-lg transition-colors hover:cursor-pointer ${hasChanges && editedRole.name?.trim()
                                        ? "bg-green-600 hover:bg-green-700 text-white"
                                        : "bg-gray-600 text-gray-400 cursor-not-allowed"
                                        }`}
                                >
                                    <FaSave />
                                </button>
                            </Tooltip>
                        )}

                        <Tooltip text="Close">
                            <button
                                onClick={handleClose}
                                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                <FaTimes />
                            </button>
                        </Tooltip>
                    </div>
                </div>

                {/* Content */}
                <div
                    ref={modalContentRef}
                    className="overflow-y-auto p-6 flex-grow"
                    style={{ scrollbarWidth: "thin", scrollbarColor: "#cbd5e0 #f7fafc" }}
                >
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Basic Information */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                    <FaUsers className="mr-2" />
                                    Role Information
                                </h4>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Role Name *
                                        </label>
                                        {isEditMode ? (
                                            <input
                                                type="text"
                                                value={editedRole.name || ""}
                                                onChange={(e) => handleInputChange("name", e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                                                placeholder="Enter role name..."
                                                required
                                            />
                                        ) : (
                                            <p className="px-3 py-2 bg-white border border-gray-200 rounded-md">
                                                {editedRole.name || "No name"}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Description
                                        </label>
                                        {isEditMode ? (
                                            <textarea
                                                value={editedRole.description || ""}
                                                onChange={(e) => handleInputChange("description", e.target.value)}
                                                rows={3}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                                                placeholder="Role description..."
                                            />
                                        ) : (
                                            <p className="px-3 py-2 bg-white border border-gray-200 rounded-md min-h-[80px]">
                                                {editedRole.description || "No description provided"}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Scope *
                                        </label>
                                        {isEditMode ? (
                                            <select
                                                value={editedRole.scope || "STATION"}
                                                onChange={(e) => handleInputChange("scope", e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                                                required
                                            >
                                                <option value="GLOBAL">Global</option>
                                                <option value="REGIONAL">Edition & Reading</option>
                                                <option value="STATION">Outlet</option>
                                            </select>
                                        ) : (
                                            <div className="flex items-center space-x-2">
                                                {editedRole.scope && getScopeIcon(editedRole.scope)}
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getScopeColor(editedRole.scope || "STATION")}`}>
                                                    {editedRole.scope}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Status
                                        </label>
                                        {isEditMode ? (
                                            <label className="flex items-center space-x-2">
                                                <input
                                                    type="checkbox"
                                                    checked={editedRole.isActive ?? true}
                                                    onChange={(e) => handleInputChange("isActive", e.target.checked)}
                                                    className="w-4 h-4 text-accent border-gray-300 rounded focus:ring-accent"
                                                />
                                                <span className="text-sm">Active</span>
                                            </label>
                                        ) : (
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${editedRole.isActive
                                                ? 'bg-green-100 text-green-800 border border-green-200'
                                                : 'bg-gray-100 text-gray-800 border border-gray-200'
                                                }`}>
                                                {editedRole.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Metadata - Solo en modo vista/editar (no crear) */}
                            {!isCreateMode && role && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                        Metadata
                                    </h4>
                                    <div className="space-y-3 text-sm">
                                        <div>
                                            <span className="font-medium text-gray-700">ID:</span>
                                            <span className="ml-2 text-gray-600">#{role.id}</span>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">Created:</span>
                                            <span className="ml-2 text-gray-600">
                                                {new Date(role.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">Updated:</span>
                                            <span className="ml-2 text-gray-600">
                                                {new Date(role.updatedAt).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Permissions */}
                        <div className="lg:col-span-2">
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                                        <BiShield className="mr-2" />
                                        Permissions
                                    </h4>
                                    <div className="flex items-center space-x-2">
                                        <div className="text-sm text-gray-600">
                                            {activePermissions.length} of {(editedRole.permissions || []).length} active
                                        </div>
                                        {isEditMode && (
                                            <button
                                                onClick={() => setShowAddPermissions(!showAddPermissions)}
                                                className="bg-accent text-white p-2 rounded-lg hover:bg-accent-dark transition-colors flex items-center space-x-1"
                                            >
                                                <FaPlus />
                                                <span className="hidden sm:inline">Add</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Add Permissions Panel */}
                                {isEditMode && showAddPermissions && (
                                    <div className="mb-4 bg-white rounded-lg border border-gray-300 p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <h5 className="font-medium text-gray-900">Add Permissions</h5>
                                            <button
                                                onClick={() => setShowAddPermissions(false)}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                <FaX />
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Search permissions..."
                                            value={permissionSearch}
                                            onChange={(e) => setPermissionSearch(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md mb-3 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                                        />
                                        <div className="max-h-40 overflow-y-auto space-y-2">
                                            {availableToAdd.length === 0 ? (
                                                <p className="text-gray-500 text-sm text-center py-4">
                                                    {permissionSearch ? "No permissions found" : "All permissions added"}
                                                </p>
                                            ) : (
                                                availableToAdd.map((permission) => (
                                                    <div
                                                        key={permission.id}
                                                        className="flex items-center justify-between p-2 border border-gray-200 rounded hover:bg-gray-50"
                                                    >
                                                        <div>
                                                            <span className="font-medium text-sm capitalize">
                                                                {permission.action} - {permission.resource}
                                                            </span>
                                                            {permission.description && (
                                                                <p className="text-xs text-gray-600">
                                                                    {permission.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <button
                                                            onClick={() => handleAddPermission(permission)}
                                                            className="bg-green-500 text-white p-1 rounded hover:bg-green-600"
                                                        >
                                                            <FaPlus />
                                                        </button>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}

                                {Object.keys(groupedPermissions).length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        <BiShield className="mx-auto text-4xl mb-2 opacity-50" />
                                        <p>No permissions assigned to this role</p>
                                        {isEditMode && (
                                            <button
                                                onClick={() => setShowAddPermissions(true)}
                                                className="mt-2 text-accent hover:text-accent-dark"
                                            >
                                                Add some permissions
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {Object.entries(groupedPermissions).map(([resource, permissions]) => (
                                            <div key={resource} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                                <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
                                                    <h5 className="font-semibold text-gray-900 capitalize">
                                                        {resource}
                                                    </h5>
                                                    <p className="text-sm text-gray-600">
                                                        {permissions.filter(p => p.isActive).length} of {permissions.length} permissions active
                                                    </p>
                                                </div>

                                                <div className="p-4">
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        {permissions.map((permission) => (
                                                            <div
                                                                key={permission.id}
                                                                className={`flex items-center justify-between p-3 rounded-lg border ${permission.isActive
                                                                    ? 'bg-green-50 border-green-200'
                                                                    : 'bg-gray-50 border-gray-200'
                                                                    }`}
                                                            >
                                                                <div className="flex items-center space-x-2 flex-1">
                                                                    <div className={`w-2 h-2 rounded-full ${permission.isActive ? 'bg-green-500' : 'bg-gray-400'
                                                                        }`} />
                                                                    <div className="flex-1">
                                                                        <p className="font-medium text-sm text-gray-900 capitalize">
                                                                            {permission.action}
                                                                        </p>
                                                                        {permission.description && (
                                                                            <p className="text-xs text-gray-600">
                                                                                {permission.description}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                {isEditMode ? (
                                                                    <div className="flex items-center space-x-1">
                                                                        <button
                                                                            onClick={() => handlePermissionToggle(permission.id)}
                                                                            className={`p-1 rounded ${permission.isActive
                                                                                ? 'text-green-600 hover:bg-green-100'
                                                                                : 'text-gray-400 hover:bg-gray-100'
                                                                                }`}
                                                                            title={permission.isActive ? "Deactivate" : "Activate"}
                                                                        >
                                                                            {permission.isActive ? <FaCheck /> : <FaX />}
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleRemovePermission(permission.id)}
                                                                            className="p-1 rounded text-red-600 hover:bg-red-100"
                                                                            title="Remove permission"
                                                                        >
                                                                            <FaTimes />
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <span className={`px-2 py-1 rounded text-xs font-medium ${permission.isActive
                                                                        ? 'bg-green-100 text-green-800'
                                                                        : 'bg-gray-100 text-gray-800'
                                                                        }`}>
                                                                        {permission.isActive ? 'Active' : 'Inactive'}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer for edit/create mode */}
                {isEditMode && (
                    <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-lg">
                        <div className="flex justify-between items-center">
                            <div className="text-sm text-gray-600">
                                {isCreateMode
                                    ? `Ready to create role${editedRole.name ? `: ${editedRole.name}` : ""}`
                                    : hasChanges ? "You have unsaved changes" : "No changes made"
                                }
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={onClose}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={!hasChanges || !editedRole.name?.trim()}
                                    className={`px-4 py-2 rounded-lg transition-colors ${hasChanges && editedRole.name?.trim()
                                        ? "bg-accent text-white hover:bg-accent-dark"
                                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        }`}
                                >
                                    {isCreateMode ? "Create Role" : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <ConfirmDialog
                isOpen={showConfirmDialog}
                onClose={() => setShowConfirmDialog(false)}
                onConfirm={onClose}
                message="You have unsaved changes. Are you sure you want to close?"
            />
        </div>
    );
};

export default RoleDetailsModal;