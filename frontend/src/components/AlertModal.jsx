import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from "lucide-react";

function AlertModal({
  isOpen,
  onClose,
  title,
  message,
  type = "info",
  buttonText = "OK",
  onConfirm,
  confirmText = "Confirm",
}) {
  const config = {
    success: {
      icon: CheckCircle,
      iconClass: "text-green-700 bg-green-50",
      buttonClass: "bg-green-700 hover:bg-green-800",
    },

    error: {
      icon: AlertCircle,
      iconClass: "text-red-700 bg-red-50",
      buttonClass: "bg-red-700 hover:bg-red-800",
    },

    warning: {
      icon: AlertTriangle,
      iconClass: "text-yellow-700 bg-yellow-50",
      buttonClass: "bg-yellow-600 hover:bg-yellow-700",
    },

    info: {
      icon: Info,
      iconClass: "text-blue-700 bg-blue-50",
      buttonClass: "bg-blue-700 hover:bg-blue-800",
    },
  };

  const selected = config[type] || config.info;
  const Icon = selected.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onClose}
        >
          <motion.div
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl sm:p-6"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${selected.iconClass}`}
              >
                <Icon size={22} />
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4">
              <h2 className="text-lg font-bold text-gray-900">{title}</h2>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                {message}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {onConfirm ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 sm:w-auto"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={onConfirm}
                    className={`w-full rounded-lg px-4 py-3 text-sm font-semibold text-white transition sm:w-auto ${selected.buttonClass}`}
                  >
                    {confirmText}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className={`w-full rounded-lg px-4 py-3 text-sm font-semibold text-white transition sm:w-auto ${selected.buttonClass}`}
                >
                  {buttonText}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AlertModal;
