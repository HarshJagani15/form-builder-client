import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getForms } from "../api/forms.api";
import type { FormData } from "../types";

const countFields = (form: FormData): number =>
  form.sections?.reduce((acc, s) => acc + (s.fields?.length ?? 0), 0) ?? 0;

const countSections = (form: FormData): number => form.sections?.length ?? 0;

const EmptyIllustration = () => (
  <svg
    width="64"
    height="64"
    viewBox="0 0 64 64"
    fill="none"
    className="opacity-20"
  >
    <rect
      x="8"
      y="12"
      width="48"
      height="40"
      rx="6"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M20 24h24M20 32h16M20 40h20"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle
      cx="48"
      cy="16"
      r="8"
      fill="#1c1917"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M48 13v3.5M48 19.5h.01"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export default function FormsList() {
  const [forms, setForms] = useState<FormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getForms()
      .then(setForms)
      .finally(() => setLoading(false));
  }, []);

  const filtered = forms.filter((f) =>
    f.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="min-h-screen bg-stone-950 px-4 py-12 pb-24 text-stone-100">
        <div className="mx-auto w-full max-w-3xl">
          <div className="mb-12 animate-fadeUp">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-px w-8 bg-stone-600" />
              <p className="text-xs font-medium uppercase tracking-widest text-stone-500">
                Form Builder
              </p>
            </div>
            <div className="flex items-end justify-between gap-4">
              <h1 className="font-display text-5xl font-light leading-none tracking-tight text-stone-100">
                Your forms
              </h1>
              <Link to="/form/create">
                <button className="group flex items-center gap-2 rounded-xl bg-stone-100 px-5 py-2.5 text-sm font-medium text-stone-900 transition-all hover:bg-white active:scale-95">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M7 2v10M2 7h10"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                  New form
                </button>
              </Link>
            </div>
          </div>

          {!loading && forms.length > 0 && (
            <div
              className="mb-8 animate-fadeUp"
              style={{ animationDelay: "0.1s" }}
            >
              <div className="relative">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 15 15"
                  fill="none"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500"
                >
                  <circle
                    cx="6.5"
                    cy="6.5"
                    r="5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M10.5 10.5l3 3"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search forms…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-stone-800 bg-stone-900 py-3 pl-11 pr-4 text-sm text-stone-100 placeholder-stone-600 outline-none transition-all focus:border-stone-600 focus:ring-2 focus:ring-stone-700/50"
                />
              </div>
            </div>
          )}

          {loading && (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-stone-800 bg-stone-900 p-5"
                >
                  <div className="mb-3 h-4 w-1/3 rounded-lg skeleton" />
                  <div className="h-3 w-1/5 rounded-lg skeleton" />
                </div>
              ))}
            </div>
          )}

          {!loading && forms.length === 0 && (
            <div className="animate-fadeUp flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-800 bg-stone-900/40 py-20 text-center">
              <EmptyIllustration />
              <p className="mt-5 text-base font-medium text-stone-400">
                No forms yet
              </p>
              <p className="mt-1 text-sm text-stone-600">
                Create your first form to get started
              </p>
              <Link to="/form/create">
                <button className="mt-6 rounded-xl border border-stone-700 bg-stone-800 px-5 py-2.5 text-sm font-medium text-stone-300 transition-all hover:border-stone-500 hover:bg-stone-700 hover:text-stone-100">
                  Create a form
                </button>
              </Link>
            </div>
          )}

          {!loading && forms.length > 0 && filtered.length === 0 && (
            <div className="animate-fadeUp flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-800 bg-stone-900/40 py-16 text-center">
              <p className="text-sm font-medium text-stone-500">
                No forms matching{" "}
                <span className="text-stone-300">"{search}"</span>
              </p>
              <button
                onClick={() => setSearch("")}
                className="mt-3 text-xs text-stone-600 underline underline-offset-2 hover:text-stone-400"
              >
                Clear search
              </button>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="mb-1 text-xs text-stone-600">
                {filtered.length} {filtered.length === 1 ? "form" : "forms"}
                {search && ` matching "${search}"`}
              </p>

              {filtered.map((form, idx) => {
                const staggerClass = idx < 6 ? `card-stagger-${idx + 1}` : "";
                const fieldCount = countFields(form);
                const sectionCount = countSections(form);
                const created = (form as any).createdAt
                  ? new Date((form as any).createdAt).toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      },
                    )
                  : null;

                return (
                  <div
                    key={(form as any)._id ?? (form as any).id}
                    className={`form-card animate-fadeUp ${staggerClass} group rounded-2xl border border-stone-800 bg-stone-900 p-5 hover:border-stone-700 hover:shadow-xl hover:shadow-black/40`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex items-center gap-2.5">
                          {created && (
                            <span className="text-xs text-stone-600">
                              {created}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display truncate text-lg font-light leading-snug tracking-tight text-stone-100 group-hover:text-white">
                          {form.title}
                        </h3>

                        <div className="mt-2 flex items-center gap-3">
                          <span className="flex items-center gap-1.5 text-xs text-stone-500">
                            <svg
                              width="11"
                              height="11"
                              viewBox="0 0 11 11"
                              fill="none"
                            >
                              <rect
                                x="1"
                                y="1"
                                width="9"
                                height="9"
                                rx="1.5"
                                stroke="currentColor"
                                strokeWidth="1.2"
                              />
                              <path
                                d="M1 4h9"
                                stroke="currentColor"
                                strokeWidth="1.2"
                              />
                            </svg>
                            {sectionCount}{" "}
                            {sectionCount === 1 ? "section" : "sections"}
                          </span>
                          <span className="h-3 w-px bg-stone-700" />
                          <span className="flex items-center gap-1.5 text-xs text-stone-500">
                            <svg
                              width="11"
                              height="11"
                              viewBox="0 0 11 11"
                              fill="none"
                            >
                              <path
                                d="M2 3h7M2 5.5h5M2 8h6"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                strokeLinecap="round"
                              />
                            </svg>
                            {fieldCount} {fieldCount === 1 ? "field" : "fields"}
                          </span>
                        </div>
                        <Link
                          to={`/form/${(form as any)._id ?? (form as any).id}/responses`}
                        >
                          <button className="mt-4 flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-300 transition-all hover:border-stone-500 hover:bg-stone-700 hover:text-white active:scale-95">
                            <svg
                              width="11"
                              height="11"
                              viewBox="0 0 11 11"
                              fill="none"
                            >
                              <path
                                d="M1.5 2.5h8v6h-8z"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                rx="1"
                              />
                              <path
                                d="M3 4.5h5M3 6.5h3"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                strokeLinecap="round"
                              />
                            </svg>
                            Responses
                          </button>
                        </Link>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                        <Link
                          to={`/form/${(form as any)._id ?? (form as any).id}`}
                        >
                          <button className="flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-300 transition-all hover:border-stone-500 hover:bg-stone-700 hover:text-white">
                            <svg
                              width="11"
                              height="11"
                              viewBox="0 0 11 11"
                              fill="none"
                            >
                              <path
                                d="M1 5.5C1 5.5 2.5 2 5.5 2S10 5.5 10 5.5 8.5 9 5.5 9 1 5.5 1 5.5z"
                                stroke="currentColor"
                                strokeWidth="1.2"
                              />
                              <circle
                                cx="5.5"
                                cy="5.5"
                                r="1.5"
                                stroke="currentColor"
                                strokeWidth="1.2"
                              />
                            </svg>
                            View
                          </button>
                        </Link>
                        <Link
                          to={`/form/${(form as any)._id ?? (form as any).id}/edit`}
                        >
                          <button className="flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-300 transition-all hover:border-stone-500 hover:bg-stone-700 hover:text-white">
                            <svg
                              width="11"
                              height="11"
                              viewBox="0 0 11 11"
                              fill="none"
                            >
                              <path
                                d="M7.5 1.5l2 2L3 10H1V8L7.5 1.5z"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                strokeLinejoin="round"
                              />
                            </svg>
                            Edit
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && forms.length > 0 && (
            <p className="mt-10 text-center text-xs text-stone-700">
              {forms.length} total {forms.length === 1 ? "form" : "forms"}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
