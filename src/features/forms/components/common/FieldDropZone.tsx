import { useDrop } from "react-dnd";
import { ITEM_TYPES } from "../../constants";
import type { DragField } from "../../types";

interface FieldDropZoneProps {
  sectionId: string;
  index: number;
  onDrop: (item: DragField, toSectionId: string, toIndex: number) => void;
}

const FieldDropZone: React.FC<FieldDropZoneProps> = ({
  sectionId,
  index,
  onDrop,
}) => {
  const [{ isOver, canDrop }, dropRef] = useDrop<
    DragField,
    void,
    { isOver: boolean; canDrop: boolean }
  >({
    accept: ITEM_TYPES.FIELD,
    drop: (item: DragField) => onDrop(item, sectionId, index),
    collect: (monitor: { isOver: () => any; canDrop: () => any }) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  return (
    <div
      ref={dropRef as unknown as React.RefObject<HTMLDivElement>}
      className={`mx-1 transition-all duration-150 ${
        isOver && canDrop
          ? "my-1 h-1 rounded-full bg-stone-900 opacity-100"
          : "h-2 opacity-0"
      }`}
    />
  );
};

export default FieldDropZone;
