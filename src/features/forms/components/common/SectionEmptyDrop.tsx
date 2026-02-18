import { useDrop } from "react-dnd";
import type { DragField } from "../../types";
import { ITEM_TYPES } from "../../constants";

interface SectionEmptyDropProps {
  sectionId: string;
  onDrop: (item: DragField, toSectionId: string, toIndex: number) => void;
}

const SectionEmptyDrop: React.FC<SectionEmptyDropProps> = ({
  sectionId,
  onDrop,
}) => {
  const [{ isOver, canDrop }, dropRef] = useDrop<
    DragField,
    void,
    { isOver: boolean; canDrop: boolean }
  >({
    accept: ITEM_TYPES.FIELD,
    drop: (item: DragField) => onDrop(item, sectionId, 0),
    collect: (monitor: { isOver: () => any; canDrop: () => any }) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  return (
    <div
      ref={dropRef as unknown as React.RefObject<HTMLDivElement>}
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-8 text-center transition-all ${
        isOver && canDrop
          ? "border-stone-400 bg-stone-100"
          : "border-stone-200 bg-stone-50/60"
      }`}
    >
      <p className="text-xs font-medium text-stone-400">
        {isOver && canDrop ? "Drop here" : "No fields in this section"}
      </p>
      <p className="mt-0.5 text-xs text-stone-300">
        Drag fields here or add one below
      </p>
    </div>
  );
};

export default SectionEmptyDrop;
