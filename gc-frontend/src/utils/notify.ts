import { toast } from "sonner";

type AlertType = "success" | "error" | "warning" | "info";

export const notify = (type: AlertType, message: string) => {
  switch (type) {
    case "success":
      toast.success(message, { duration: 3000 });
      break;
    case "error":
      toast.error(message, { duration: 4000 });
      break;
    case "warning":
      toast.warning(message, { duration: 3500 });
      break;
    default:
      toast(message);
  }
};
