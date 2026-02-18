import { useDragLayer } from "react-dnd";
import { ITEM_TYPES } from "../../constants";
import type { DragField, DragSection } from "../../types";

const CustomDragLayer: React.FC = () => {
  const { isDragging, item, itemType, currentOffset } = useDragLayer(
    (monitor: {
      isDragging: () => any;
      getItem: () => DragField | DragSection | null;
      getItemType: () => any;
      getClientOffset: () => any;
    }) => ({
      isDragging: monitor.isDragging(),
      item: monitor.getItem() as DragField | DragSection | null,
      itemType: monitor.getItemType(),
      currentOffset: monitor.getClientOffset(),
    }),
  );

  if (!isDragging || !currentOffset || !item) return null;

  const { x, y } = currentOffset;

  return (
    <div className="pointer-events-none fixed inset-0 z-99999">
      <div
        style={{ transform: `translate(${x + 12}px, ${y - 20}px)` }}
        className="w-64 rounded-xl border border-stone-300 bg-white px-4 py-3 shadow-2xl ring-1 ring-stone-900/10 opacity-95 rotate-1"
      >
        {itemType === ITEM_TYPES.FIELD && (
          <>
            <span className="mb-1.5 inline-block rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-500">
              {(item as DragField).fieldId}
            </span>
            <p className="text-sm font-semibold text-stone-700">
              Moving field…
            </p>
          </>
        )}
        {itemType === ITEM_TYPES.SECTION && (
          <p className="text-sm font-semibold text-stone-700">
            Moving section…
          </p>
        )}
      </div>
    </div>
  );
};

export default CustomDragLayer;
