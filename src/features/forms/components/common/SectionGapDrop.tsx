import { useDrop } from "react-dnd";
import { ITEM_TYPES } from "../../constants";
import type { DragSection } from "../../types";

interface SectionGapDropProps {
  index: number;
  onDrop: (item: DragSection, toIndex: number) => void;
}

const SectionGapDrop: React.FC<SectionGapDropProps> = ({ index, onDrop }) => {
  const [{ isOver, canDrop }, dropRef] = useDrop<
    DragSection,
    void,
    { isOver: boolean; canDrop: boolean }
  >({
    accept: ITEM_TYPES.SECTION,
    drop: (item: DragSection) => onDrop(item, index),
    collect: (monitor: { isOver: () => any; canDrop: () => any }) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  return (
    <div
      ref={dropRef as unknown as React.RefObject<HTMLDivElement>}
      className={`transition-all duration-150 ${
        isOver && canDrop ? "my-1 h-1.5 rounded-full bg-stone-900" : "h-3"
      }`}
    />
  );
};

export default SectionGapDrop;
