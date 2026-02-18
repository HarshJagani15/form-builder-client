import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getFormResponses } from "../api/forms.api";

type FieldResponse = {
  label: string;
  value: unknown;
};

type SectionResponse = {
  sectionTitle: string;
  fields: FieldResponse[];
};

type FormResponse = {
  _id: string;
  responses: SectionResponse[];
  createdAt: string;
};

export default function FormResponses() {
  const { id } = useParams();

  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    getFormResponses(id)
      .then((data) => setResponses(data as FormResponse[]))
      .catch(() => setError("Failed to load responses"))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen bg-stone-950 px-4 py-12 text-stone-100">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-500">
              Form Responses
            </p>
            <h1 className="font-display text-4xl font-light tracking-tight">
              Responses
            </h1>
          </div>

          <Link to="/">
            <button className="rounded-lg border border-stone-700 bg-stone-800 px-4 py-2 text-sm text-stone-300 hover:bg-stone-700 hover:text-white transition-all">
              Back
            </button>
          </Link>
        </div>

        {loading && (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-stone-800 bg-stone-900 p-6"
              >
                <div className="h-4 w-1/4 rounded skeleton mb-3" />
                <div className="h-3 w-2/3 rounded skeleton" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && <p className="text-red-400">{error}</p>}

        {!loading && responses.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-800 bg-stone-900/40 py-20 text-center">
            <p className="text-stone-400">No responses yet</p>
            <p className="text-sm text-stone-600 mt-1">
              Submissions will appear here once users fill the form.
            </p>
          </div>
        )}

        {!loading && responses.length > 0 && (
          <div className="flex flex-col gap-6">
            {responses.map((response, index) => {
              const date = new Date(response.createdAt).toLocaleString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                },
              );

              return (
                <div
                  key={response._id}
                  className="animate-fadeUp rounded-2xl border border-stone-800 bg-stone-900 p-6"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="mb-5 flex justify-between items-center">
                    <h3 className="font-display text-lg font-light">
                      Submission #{index + 1}
                    </h3>
                    <span className="text-xs text-stone-500">{date}</span>
                  </div>

                  <div className="flex flex-col gap-6">
                    {response.responses.map((section) => (
                      <div key={section.sectionTitle}>
                        <h4 className="mb-3 text-sm font-medium text-stone-400">
                          {section.sectionTitle}
                        </h4>

                        <div className="grid gap-3 sm:grid-cols-2">
                          {section.fields.map((field) => (
                            <div
                              key={field.label}
                              className="rounded-lg border border-stone-800 bg-stone-950 p-3"
                            >
                              <p className="text-xs text-stone-500">
                                {field.label}
                              </p>
                              <p className="mt-1 text-sm text-stone-200 break-word">
                                {String(field.value || "—")}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && responses.length > 0 && (
          <p className="mt-10 text-center text-xs text-stone-700">
            {responses.length} total submissions
          </p>
        )}
      </div>
    </div>
  );
}
