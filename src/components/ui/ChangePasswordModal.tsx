import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FaKey } from "react-icons/fa";

export interface ChangePasswordModalProps {
  client?: any;
  open?: boolean;
  title?: string;
  description?: string;
  onClose: () => void;
  onSubmit: (password: string) => void;
}

export function ChangePasswordModal({
  client,
  open = true,
  title = "Change Password",
  description = "Enter the new password for the user.",
  onClose,
  onSubmit,
}: ChangePasswordModalProps) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-sm mx-2 p-6">
        {/* Nice and reusable header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-accent/10 rounded-lg">
            <FaKey className="text-2xl text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="text-gray-600 text-sm">{description}</p>
            {client && (
              <p className="mt-1 text-gray-700">
                Client: <span className="font-semibold">{client.name}</span>
              </p>
            )}
          </div>
        </div>
        <input
          type="password"
          className="block w-full border rounded-lg px-4 py-2 mb-4"
          placeholder="New password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button
            variant="primary"
            onClick={async () => {
              setLoading(true);
              await onSubmit(password);
              setLoading(false);
            }}
            disabled={loading || !password}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}