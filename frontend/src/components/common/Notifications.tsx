import { Toaster } from "sonner";

export default function Notifications() {
  return (
    <Toaster
      richColors
      position="top-right"
      expand
      closeButton
    />
  );
}