import { useEffect, useRef } from "react";
import { useDrag, useDrop } from "react-dnd";
import { ITEM_TYPES } from "../../constants";
import type { DragField, DragSection, FormSection } from "../../types";
import FieldDropZone from "./FieldDropZone";
import FieldCard from "./FieldCard";
import SectionEmptyDrop from "./SectionEmptyDrop";

interface SectionBlockProps {
  section: FormSection;
  index: number;
  totalSections: number;
  totalFields: number;
  onAddField: (sectionId: string) => void;
  onRemoveField: (sectionId: string, fieldId: string) => void;
  onEditSection: (sectionId: string) => void;
  onRemoveSection: (sectionId: string) => void;
  onDropField: (item: DragField, toSectionId: string, toIndex: number) => void;
  onDropSection: (item: DragSection, toIndex: number) => void;
}

export const GripIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <circle cx="4" cy="3" r="1.1" fill="currentColor" />
    <circle cx="9" cy="3" r="1.1" fill="currentColor" />
    <circle cx="4" cy="6.5" r="1.1" fill="currentColor" />
    <circle cx="9" cy="6.5" r="1.1" fill="currentColor" />
    <circle cx="4" cy="10" r="1.1" fill="currentColor" />
    <circle cx="9" cy="10" r="1.1" fill="currentColor" />
  </svg>
);

export const XIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path
      d="M10 3L3 10M3 3l7 7"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

const SectionBlock: React.FC<SectionBlockProps> = ({
  section,
  index,
  totalSections,
  totalFields,
  onAddField,
  onRemoveField,
  onEditSection,
  onRemoveSection,
  onDropField,
  onDropSection,
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const isDefault = !section.title;

  const [{ isDraggingSection }, sectionDrag, sectionPreview] = useDrag<
    DragSection,
    void,
    { isDraggingSection: boolean }
  >({
    type: ITEM_TYPES.SECTION,
    item: { type: "SECTION", sectionId: section.id, sourceIndex: index },
    collect: (monitor: { isDragging: () => any }) => ({
      isDraggingSection: monitor.isDragging(),
    }),
  });

  useEffect(() => {
    sectionPreview(new Image(), { captureDraggingState: true });
  }, [sectionPreview]);

  sectionDrag(headerRef);

  const [{ isOverSection }, sectionDrop] = useDrop<
    DragSection,
    void,
    { isOverSection: boolean }
  >({
    accept: ITEM_TYPES.SECTION,
    drop: (item: DragSection) => {
      if (item.sectionId !== section.id) onDropSection(item, index);
    },
    collect: (monitor: { isOver: (arg0: { shallow: boolean }) => any }) => ({
      isOverSection: monitor.isOver({ shallow: true }),
    }),
  });

  const sectionRef = useRef<HTMLDivElement>(null);
  sectionDrop(sectionRef);

  return (
    <div
      ref={sectionRef}
      className={`rounded-2xl border bg-white transition-all duration-150 ${
        isDraggingSection
          ? "opacity-30 scale-[0.98]"
          : isOverSection
            ? "border-stone-400 shadow-lg ring-2 ring-stone-200"
            : isDefault
              ? "border-stone-200 shadow-sm"
              : "border-stone-300 shadow-sm"
      }`}
    >
      {(!isDefault || totalSections > 1) && (
        <div
          ref={headerRef}
          className={`flex cursor-grab items-center gap-2 rounded-t-2xl px-4 py-3 active:cursor-grabbing select-none ${
            isDefault ? "bg-stone-50" : "bg-stone-900"
          }`}
          title="Drag to reorder section"
        >
          <span className={isDefault ? "text-stone-300" : "text-stone-500"}>
            <GripIcon />
          </span>

          <span
            className={`flex-1 text-sm font-semibold ${isDefault ? "text-stone-500" : "text-white"}`}
          >
            {section.title || "Default section"}
          </span>

          <div className="flex items-center gap-1">
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                isDefault
                  ? "bg-stone-200 text-stone-500"
                  : "bg-white/15 text-white/80"
              }`}
            >
              {section.fields.length}{" "}
              {section.fields.length === 1 ? "field" : "fields"}
            </span>

            {!isDefault && (
              <button
                type="button"
                onClick={() => onEditSection(section.id)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                title="Rename section"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M8.5 1.5l2 2L3 11H1v-2L8.5 1.5z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}

            {totalSections > 1 && (
              <button
                type="button"
                onClick={() => onRemoveSection(section.id)}
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                  isDefault
                    ? "text-stone-400 hover:bg-rose-50 hover:text-rose-500"
                    : "text-white/50 hover:bg-white/10 hover:text-white"
                }`}
                title="Remove section"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <XIcon />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="p-4">
        {section.fields.length === 0 ? (
          <SectionEmptyDrop sectionId={section.id} onDrop={onDropField} />
        ) : (
          <div className="flex flex-col">
            <FieldDropZone
              sectionId={section.id}
              index={0}
              onDrop={onDropField}
            />

            {section.fields.map((field, fi) => (
              <div key={field.id} className="flex flex-col">
                <FieldCard
                  field={field}
                  sectionId={section.id}
                  index={fi}
                  onRemove={() => onRemoveField(section.id, field.id)}
                  onDropField={onDropField}
                />
                <FieldDropZone
                  sectionId={section.id}
                  index={fi + 1}
                  onDrop={onDropField}
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => onAddField(section.id)}
          disabled={totalFields >= 20}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-200 py-2.5 text-sm font-medium text-stone-400 transition-all hover:border-stone-400 hover:bg-stone-50 hover:text-stone-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path
              d="M6.5 2v9M2 6.5h9"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          Add field{section.title ? ` to "${section.title}"` : ""}
        </button>
      </div>
    </div>
  );
};

export default SectionBlock;
