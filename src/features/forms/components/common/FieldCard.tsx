import { useEffect, useRef } from "react";
import { GripIcon, XIcon } from "./SectionBlock";
import type { DragField, FormField, InputType } from "../../types";
import { useDrag, type DragSourceMonitor } from "react-dnd";
import { ITEM_TYPES } from "../../constants";

interface FieldCardProps {
  field: FormField;
  sectionId: string;
  index: number;
  onRemove: () => void;
  onDropField: (item: DragField, toSectionId: string, toIndex: number) => void;
}

const TYPE_META: Record<InputType, { label: string; color: string }> = {
  text: { label: "Text", color: "bg-sky-50 text-sky-600 border-sky-100" },
  email: {
    label: "Email",
    color: "bg-violet-50 text-violet-600 border-violet-100",
  },
  password: {
    label: "Password",
    color: "bg-amber-50 text-amber-600 border-amber-100",
  },
  number: {
    label: "Number",
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  date: { label: "Date", color: "bg-rose-50 text-rose-600 border-rose-100" },
};

const FieldCard: React.FC<FieldCardProps> = ({
  field,
  sectionId,
  index,
  onRemove,
}) => {
  const meta = TYPE_META[field.type];
  const dragRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag, dragPreview] = useDrag<
    DragField,
    void,
    { isDragging: boolean }
  >({
    type: ITEM_TYPES.FIELD,
    item: {
      type: "FIELD",
      fieldId: field.id,
      sourceSectionId: sectionId,
      sourceIndex: index,
    },
    collect: (monitor: DragSourceMonitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  useEffect(() => {
    dragPreview(new Image(), { captureDraggingState: true });
  }, [dragPreview]);

  drag(dragRef);

  return (
    <div
      ref={dragRef}
      className={`group relative flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition-all ${
        isDragging ? "opacity-30 scale-95" : "hover:shadow-md"
      }`}
    >
      <div
        className="mt-0.5 flex h-7 w-5 cursor-grab items-center justify-center rounded-lg text-stone-300 transition-colors hover:bg-stone-100 hover:text-stone-500 active:cursor-grabbing"
        title="Drag to reorder"
      >
        <GripIcon />
      </div>

      <div className="min-w-0 flex-1">
        <span
          className={`mb-2 inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-semibold ${meta.color}`}
        >
          {meta.label}
        </span>
        <p className="truncate pr-6 text-sm font-semibold text-stone-800">
          {field.label}
        </p>
        {field.placeholder && (
          <p className="truncate text-xs text-stone-400">{field.placeholder}</p>
        )}
        <input
          type={field.type}
          placeholder={field.placeholder || field.label}
          readOnly
          className="mt-2.5 w-full cursor-default rounded-lg border border-stone-100 bg-stone-50 px-3 py-1.5 text-xs text-stone-300 outline-none"
        />
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-rose-400 opacity-0 transition-all hover:bg-rose-100 hover:text-rose-600 group-hover:opacity-100"
        title="Remove field"
      >
        <XIcon />
      </button>
    </div>
  );
};

export default FieldCard;
