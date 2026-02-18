import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import CreateFormInner from "../components/create-form/Index";
export default function CreateForm() {
  return (
    <>
      <DndProvider backend={HTML5Backend}>
        <CreateFormInner />
      </DndProvider>
    </>
  );
}
