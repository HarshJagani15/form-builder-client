import React, { useEffect } from "react";
import Portal from "./Portal";

interface DialogProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: string;
  children?: React.ReactNode;
}

const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-9999 bg-black/50" onClick={onClose} />

      <div className="pointer-events-none fixed inset-0 z-10000 flex items-center justify-center p-4">
        <div
          className="pointer-events-auto relative w-full max-w-xl rounded-lg bg-white p-6 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {title && (
            <h2 className="font-PlusJakartaSans mb-6 text-[32px] text-lg font-600">
              {title}
            </h2>
          )}

          <div className="mt-8 text-xl text-gray-600">
            <div className="text-lg font-medium text-gray-700">{children}</div>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default Dialog;
