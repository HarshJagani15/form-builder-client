import { useEffect, useState } from "react";
import type { FormField, FormSection, InputType } from "../../types";
import Dialog from "../../../../shared/components/Dialog";

interface FieldErrors {
  type?: string;
  label?: string;
}

const INPUT_TYPES: {
  value: InputType;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "text",
    label: "Text",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M2 3h10M7 3v8M4 11h6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "email",
    label: "Email",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect
          x="1.5"
          y="3"
          width="11"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M1.5 5l5.5 3.5L12.5 5"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "password",
    label: "Password",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect
          x="3"
          y="6"
          width="8"
          height="6"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M5 6V4.5a2 2 0 014 0V6"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "number",
    label: "Number",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M5 2L3.5 12M10.5 2L9 12M2 5h10M1.5 9h10"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "date",
    label: "Date",
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <rect
          x="1.5"
          y="2.5"
          width="11"
          height="10"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M1.5 6.5h11M5 1v3M9 1v3"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

interface AddFieldDialogProps {
  isOpen: boolean;
  onClose: () => void;
  sections: FormSection[];
  onAdd: (field: Omit<FormField, "id">, sectionId: string) => void;
  defaultSectionId?: string;
}

const AddFieldDialog: React.FC<AddFieldDialogProps> = ({
  isOpen,
  onClose,
  sections,
  onAdd,
  defaultSectionId,
}) => {
  const [type, setType] = useState<InputType | "">("");
  const [label, setLabel] = useState("");
  const [placeholder, setPlaceholder] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState({ type: false, label: false });

  useEffect(() => {
    if (isOpen) setSectionId(defaultSectionId ?? sections[0]?.id ?? "");
  }, [isOpen, defaultSectionId, sections]);

  const reset = () => {
    setType("");
    setLabel("");
    setPlaceholder("");
    setErrors({});
    setTouched({ type: false, label: false });
  };
  const handleClose = () => {
    reset();
    onClose();
  };

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (!type) e.type = "Please select a field type.";
    if (!label.trim()) e.label = "Label is required.";
    else if (label.trim().length < 2)
      e.label = "Label must be at least 2 characters.";
    return e;
  };

  const handleSubmit = () => {
    setTouched({ type: true, label: true });
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    onAdd(
      {
        type: type as InputType,
        label: label.trim(),
        placeholder: placeholder.trim(),
      },
      sectionId,
    );
    reset();
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Add a field">
      <div className="mb-5">
        <label className="mb-2 block text-sm font-medium text-stone-700">
          Field type <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-5 gap-2">
          {INPUT_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => {
                setType(t.value);
                setTouched((p) => ({ ...p, type: true }));
              }}
              className={`flex flex-col items-center gap-1.5 rounded-xl border py-3 text-xs font-medium transition-all ${
                type === t.value
                  ? "border-stone-900 bg-stone-900 text-white shadow-sm"
                  : "border-stone-200 bg-white text-stone-500 hover:border-stone-400 hover:text-stone-700"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
        {touched.type && errors.type && (
          <p className="mt-1.5 text-xs text-rose-500">{errors.type}</p>
        )}
      </div>

      <div className="mb-4">
        <label className="mb-1.5 block text-sm font-medium text-stone-700">
          Label <span className="text-rose-500">*</span>
        </label>
        <input
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-300 outline-none transition-all focus:ring-2 focus:ring-stone-900/10 ${
            touched.label && errors.label
              ? "border-rose-400 bg-rose-50 focus:border-rose-500"
              : "border-stone-200 bg-white focus:border-stone-900"
          }`}
          placeholder="e.g. Full Name"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => {
            setTouched((p) => ({ ...p, label: true }));
            setErrors(validate());
          }}
        />
        {touched.label && errors.label && (
          <p className="mt-1.5 text-xs text-rose-500">{errors.label}</p>
        )}
      </div>

      <div className="mb-5">
        <label className="mb-1.5 block text-sm font-medium text-stone-700">
          Placeholder{" "}
          <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <input
          className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-300 outline-none transition-all focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
          placeholder="e.g. Enter your full name"
          value={placeholder}
          onChange={(e) => setPlaceholder(e.target.value)}
        />
      </div>

      {sections.length > 1 && (
        <div className="mb-6">
          <label className="mb-1.5 block text-sm font-medium text-stone-700">
            Add to section
          </label>
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title || "Default section"}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={handleClose}
          className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300 hover:bg-stone-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-85"
        >
          Add field
        </button>
      </div>
    </Dialog>
  );
};

export default AddFieldDialog;
