import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import EditFormInner from "../components/edit-form/Index";

export default function EditForm() {
  return (
    <DndProvider backend={HTML5Backend}>
      <EditFormInner />
    </DndProvider>
  );
}
