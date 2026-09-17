import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

interface ConfirmToastProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => Promise<void> | void;
  onCancel?: () => void;
}

export const confirmToast = ({
  title,
  description,
  icon = <AlertCircle className="w-4 h-4 text-[#FB7185]" />,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
}: ConfirmToastProps) => {
  toast(
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-medium">{title}</span>
      </div>
      {description && (
        <div className="text-sm text-gray-600">{description}</div>
      )}
      <div className="flex gap-2 mt-2">
        <button
          onClick={async () => {
            toast.dismiss();
            await onConfirm();
          }}
          className="px-3 py-1 bg-[#FB7185]/10 text-[#FB7185] rounded-lg hover:bg-[#FB7185]/20 transition-colors border border-[#FB7185]/20 text-sm"

        >
          {confirmLabel}
        </button>
        <button
          onClick={() => {
            toast.dismiss();
            onCancel?.();
          }}
          className="px-3 py-1 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
        >
          {cancelLabel}
        </button>
      </div>
    </div>,
    { duration: 10000 }
  );
};
