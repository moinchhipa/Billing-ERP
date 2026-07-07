import { AlertCircle, HelpCircle, X } from "lucide-react";
import Button from "./Button";

const Modal = ({
  isOpen,
  title,
  message,
  variant = "confirm", // 'alert' or 'confirm'
  onConfirm,
  onCancel,
  confirmText = "OK",
  cancelText = "Cancel",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[var(--primary)]/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden font-['DM_Sans',sans-serif] transform scale-100 transition-all duration-300">
        
        {/* Header decoration */}
        <div className="bg-[var(--primary)] px-6 py-4 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-white/[0.04]" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-white/[0.08] flex items-center justify-center shrink-0 text-[var(--primary-light)]">
                {variant === "confirm" ? (
                  <HelpCircle size={16} />
                ) : (
                  <AlertCircle size={16} />
                )}
              </div>
              <h3 className="text-xs font-bold text-white leading-tight">
                {title || (variant === "confirm" ? "Confirm Action" : "Alert Notification")}
              </h3>
            </div>
            {variant === "confirm" && onCancel && (
              <button
                onClick={onCancel}
                className="text-[var(--primary-light)] hover:text-white rounded-lg hover:bg-white/[0.08] p-1 transition-all cursor-pointer"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Message body */}
        <div className="p-6">
          <p className="text-xs font-bold text-[var(--text-secondary)] leading-relaxed">
            {message}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="px-6 pb-5 flex items-center justify-end gap-2">
          {variant === "confirm" && onCancel && (
            <Button
              text={cancelText}
              variant="secondary"
              height="h-[34px]"
              width="w-auto"
              className="px-4 text-xs font-bold"
              onClick={onCancel}
            />
          )}
          <Button
            text={confirmText}
            variant="primary"
            height="h-[34px]"
            width="w-auto"
            className="px-5 text-xs font-bold"
            onClick={onConfirm}
          />
        </div>
      </div>
    </div>
  );
};

export default Modal;
