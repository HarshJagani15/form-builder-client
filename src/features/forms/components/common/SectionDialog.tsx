import { useEffect, useState } from "react";
import Dialog from "../../../../shared/components/Dialog";

interface SectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string) => void;
  initial?: string;
  mode: "add" | "edit";
}

const SectionDialog: React.FC<SectionDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  initial = "",
  mode,
}) => {
  const [title, setTitle] = useState(initial);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setTitle(initial);
      setError("");
    }
  }, [isOpen, initial]);

  const handleSave = () => {
    if (!title.trim()) {
      setError("Section name is required.");
      return;
    }
    if (title.trim().length < 2) {
      setError("Must be at least 2 characters.");
      return;
    }
    onSave(title.trim());
    setTitle("");
    setError("");
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "add" ? "Add a section" : "Rename section"}
    >
      <div className="mb-6">
        <label className="mb-1.5 block text-sm font-medium text-stone-700">
          Section name <span className="text-rose-500">*</span>
        </label>
        <input
          autoFocus
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-300 outline-none transition-all focus:ring-2 focus:ring-stone-900/10 ${
            error
              ? "border-rose-400 bg-rose-50"
              : "border-stone-200 bg-white focus:border-stone-900"
          }`}
          placeholder="e.g. Personal Details"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
        />
        {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}
      </div>
      <div className="flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300 hover:bg-stone-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-85"
        >
          {mode === "add" ? "Add section" : "Save"}
        </button>
      </div>
    </Dialog>
  );
};

export default SectionDialog;
