import { createBrowserRouter } from "react-router-dom";
import FormsList from "../features/forms/pages/Home";
import CreateForm from "../features/forms/pages/CreateForm";
import EditForm from "../features/forms/pages/EditForm";
import ViewForm from "../features/forms/pages/ViewForm";
import FormResponses from "../features/forms/pages/FormResponses";

const router = createBrowserRouter([
  {
    path: "/",
    children: [
      {
        index: true,
        element: <FormsList />,
      },
      {
        path: "form",
        children: [
          {
            path: "create",
            element: <CreateForm />,
          },
          {
            path: ":id/edit",
            element: <EditForm />,
          },
          {
            path: ":id",
            element: <ViewForm />,
          },
          {
            path: ":id/responses",
            element: <FormResponses />,
          },
        ],
      },
    ],
  },
]);

export default router;
