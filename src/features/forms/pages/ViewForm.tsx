import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getFormById, submitFormResponse } from "../api/forms.api";
import type { InputType } from "../types";
import { EMAIL_RE } from "../constants";

interface ApiField {
  _id: string;
  type: InputType;
  label: string;
  placeholder: string;
  order: number;
  required: boolean;
}

interface ApiSection {
  _id: string;
  title: string;
  order: number;
  fields: ApiField[];
}

interface ApiForm {
  _id: string;
  title: string;
  status: string;
  sections: ApiSection[];
}

type FieldValues = Record<string, string>;
type FieldErrors = Record<string, string>;
type TouchedMap = Record<string, boolean>;

const validateField = (field: ApiField, val: string): string => {
  const v = val.trim();

  if (!v) return `${field.label} is required.`;

  if (field.type === "email" && !EMAIL_RE.test(v))
    return "Please enter a valid email address.";

  if (field.type === "number" && isNaN(Number(v)))
    return "Please enter a valid number.";

  if (field.type === "date" && isNaN(Date.parse(v)))
    return "Please enter a valid date.";

  if (field.type === "password" && v.length < 6)
    return "Password must be at least 6 characters.";

  if (field.type === "text" && v.length < 2)
    return `${field.label} must be at least 2 characters.`;

  return "";
};

const ChevronLeft = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M10 3L5 8l5 5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CheckCircle = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" />
    <path
      d="M14 24l7 7 13-14"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SpinnerIcon = () => (
  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
    />
  </svg>
);

const WarnIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 13 13"
    fill="none"
    className="shrink-0"
  >
    <circle
      cx="6.5"
      cy="6.5"
      r="5.25"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M6.5 3.5V7M6.5 9.5h.01"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

interface FieldInputProps {
  field: ApiField;
  value: string;
  error: string;
  touched: boolean;
  onChange: (id: string, value: string) => void;
  onBlur: (id: string) => void;
}

const FieldInput: React.FC<FieldInputProps> = ({
  field,
  value,
  error,
  touched,
  onChange,
  onBlur,
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold uppercase tracking-wide text-stone-600">
      {field.label}
      <span className="ml-1 text-rose-400">*</span>
    </label>

    <input
      type={field.type}
      placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
      value={value}
      onChange={(e) => onChange(field._id, e.target.value)}
      onBlur={() => onBlur(field._id)}
      autoComplete={
        field.type === "email"
          ? "email"
          : field.type === "password"
            ? "current-password"
            : "off"
      }
      className={`w-full rounded-xl border px-4 py-2.5 text-sm text-stone-900
        placeholder-stone-300 outline-none transition-all duration-150
        focus:ring-2 focus:ring-stone-900/8 ${
          touched && error
            ? "border-rose-400 bg-rose-50/60 focus:border-rose-500"
            : "border-stone-200 bg-white focus:border-stone-800"
        }`}
    />

    {touched && error && (
      <p className="flex items-center gap-1 text-xs text-rose-500">
        <WarnIcon />
        {error}
      </p>
    )}
  </div>
);

interface SuccessScreenProps {
  formTitle: string;
  response: SubmittedSection[];
  onReset: () => void;
  onNavigate: () => void;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({
  formTitle,
  response,
  onReset,
  onNavigate,
}) => (
  <div className="animate-fadeUp mx-auto w-full max-w-2xl">
    <div className="mb-6 overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
      <div className="flex flex-col items-center px-8 py-12 text-center">
        <div className="mb-5 text-emerald-500">
          <CheckCircle />
        </div>
        <h2 className="font-display mb-2 text-2xl font-semibold tracking-tight text-stone-900">
          Submitted successfully
        </h2>
        <p className="text-sm text-stone-500">
          Your response for{" "}
          <span className="font-medium text-stone-700">"{formTitle}"</span> has
          been recorded.
        </p>
      </div>

      <div className="border-t border-stone-100 bg-stone-50/60 px-6 py-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-stone-400">
          Submitted response
        </p>
        <div className="rounded-xl border border-stone-200 bg-white">
          {response.map((section, si) => (
            <div
              key={si}
              className="border-b border-stone-100 last:border-none"
            >
              <div className="bg-stone-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-black">
                {section.sectionTitle}
              </div>

              {section.fields.map((field, fi) => (
                <div
                  key={fi}
                  className="flex items-start justify-between gap-6 px-4 py-3 border-t border-stone-100 first:border-t-0"
                >
                  <span className="w-2/5 shrink-0 truncate text-xs font-medium text-stone-500">
                    {field.label}
                  </span>

                  <span className="min-w-0 flex-1 break-all text-right text-sm font-medium text-stone-800">
                    {field.label.toLowerCase().includes("password")
                      ? "••••••••"
                      : String(field.value) || "—"}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="flex items-center justify-center gap-3">
      <button
        onClick={onReset}
        className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm
          font-medium text-stone-600 transition-colors hover:border-stone-300 hover:bg-stone-50"
      >
        Fill again
      </button>
      <button
        onClick={onNavigate}
        className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium
          text-white transition-opacity hover:opacity-85"
      >
        Back to forms
      </button>
    </div>
  </div>
);

type SubmittedSection = {
  sectionTitle: string;
  fields: { label: string; value: unknown }[];
};

export default function ViewForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [form, setForm] = useState<ApiForm | null>(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [values, setValues] = useState<FieldValues>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<TouchedMap>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitResponse, setSubmitResponse] = useState<SubmittedSection[]>([]);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!id) {
      setFetchError("No form ID provided.");
      setFetching(false);
      return;
    }

    getFormById(id)
      .then((data: any) => {
        if (!data) {
          setFetchError("Form not found.");
          return;
        }

        const sorted: ApiForm = {
          ...data,
          sections: [...(data.sections ?? [])]
            .sort((a: ApiSection, b: ApiSection) => a.order - b.order)
            .map((s: ApiSection) => ({
              ...s,
              fields: [...(s.fields ?? [])].sort((a, b) => a.order - b.order),
            })),
        };

        setForm(sorted);

        const initial: FieldValues = {};
        sorted.sections.forEach((s) =>
          s.fields.forEach((f) => {
            initial[f._id] = "";
          }),
        );
        setValues(initial);
      })
      .catch(() => setFetchError("Failed to load form. Please try again."))
      .finally(() => setFetching(false));
  }, [id]);

  const handleChange = (fieldId: string, val: string) => {
    setValues((prev) => ({ ...prev, [fieldId]: val }));

    if (touched[fieldId] && form) {
      const field = form.sections
        .flatMap((s) => s.fields)
        .find((f) => f._id === fieldId);
      if (field) {
        setErrors((prev) => ({
          ...prev,
          [fieldId]: validateField(field, val),
        }));
      }
    }
  };

  const handleBlur = (fieldId: string) => {
    setTouched((prev) => ({ ...prev, [fieldId]: true }));

    if (form) {
      const field = form.sections
        .flatMap((s) => s.fields)
        .find((f) => f._id === fieldId);
      if (field) {
        setErrors((prev) => ({
          ...prev,
          [fieldId]: validateField(field, values[fieldId] ?? ""),
        }));
      }
    }
  };

  const validateAll = (): boolean => {
    if (!form) return false;

    const newErrors: FieldErrors = {};
    const allTouched: TouchedMap = {};

    form.sections.forEach((section) => {
      section.fields.forEach((field) => {
        allTouched[field._id] = true;
        const err = validateField(field, values[field._id] ?? "");
        if (err) newErrors[field._id] = err;
      });
    });

    setTouched(allTouched);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setSubmitError("");
    if (!validateAll()) return;

    try {
      setSubmitting(true);

      const labelled = new Map<string, Map<string, unknown>>();

      form!.sections.forEach((section) => {
        const sectionKey = section.title || "Default Section";

        if (!labelled.has(sectionKey)) {
          labelled.set(sectionKey, new Map());
        }

        const sectionMap = labelled.get(sectionKey)!;

        section.fields.forEach((field) => {
          sectionMap.set(field.label, values[field._id] ?? "");
        });
      });

      const responsePayload = Array.from(labelled.entries()).map(
        ([sectionTitle, fields]) => ({
          sectionTitle,
          fields: Array.from(fields.entries()).map(([label, value]) => ({
            label,
            value,
          })),
        }),
      );

      const apiResponse = await submitFormResponse(form!._id, {
        responses: responsePayload,
      });

      console.log("API response:", apiResponse);

      setSubmitResponse(responsePayload);
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      setSubmitError("Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (!form) return;
    const initial: FieldValues = {};
    form.sections.forEach((s) =>
      s.fields.forEach((f) => {
        initial[f._id] = "";
      }),
    );
    setValues(initial);
    setErrors({});
    setTouched({});
    setSubmitted(false);
    setSubmitResponse([]);
    setSubmitError("");
  };

  const totalFields = Object.keys(values).length;
  const filledFields = Object.values(values).filter((v) => v.trim()).length;

  if (fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <SpinnerIcon />
          <p className="text-sm text-stone-400">Loading form…</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
        <div className="w-full max-w-sm rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-400">
            <WarnIcon />
          </div>
          <p className="text-sm font-medium text-stone-800">{fetchError}</p>
          <button
            onClick={() => navigate("/")}
            className="mt-5 rounded-xl border border-stone-200 bg-white px-5 py-2.5
              text-sm font-medium text-stone-600 transition-colors hover:bg-stone-50"
          >
            Back to forms
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-stone-50 px-4 py-12 pb-24">
        <div className="mx-auto w-full max-w-2xl">
          <button
            onClick={() => navigate("/")}
            className="mb-8 flex items-center gap-1.5 text-sm text-stone-400
              transition-colors hover:text-stone-700"
          >
            <ChevronLeft />
            All forms
          </button>

          {submitted ? (
            <SuccessScreen
              formTitle={form!.title}
              response={submitResponse}
              onReset={handleReset}
              onNavigate={() => navigate("/")}
            />
          ) : (
            <>
              <div className="animate-fadeUp mb-8">
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-stone-400">
                  Fill out form
                </p>
                <h1 className="font-display text-4xl font-light tracking-tight text-stone-900">
                  {form!.title}
                </h1>
                {form!.status === "draft" && (
                  <span
                    className="mt-2 inline-flex items-center rounded-full border
                    border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-600"
                  >
                    Draft
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-5">
                {form!.sections.map((section, si) => (
                  <div
                    key={section._id}
                    className={`animate-fadeUp overflow-hidden rounded-2xl border
                      border-stone-200 bg-white shadow-sm section-stagger-${Math.min(si + 1, 5)}`}
                  >
                    {section.title && (
                      <div className="border-b border-stone-100 bg-stone-900 px-6 py-3.5">
                        <h2 className="text-sm font-semibold tracking-wide text-white">
                          {section.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-stone-400">
                          {section.fields.length}{" "}
                          {section.fields.length === 1 ? "field" : "fields"}
                        </p>
                      </div>
                    )}

                    <div className="p-6">
                      <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
                        {section.fields.map((field) => (
                          <FieldInput
                            key={field._id}
                            field={field}
                            value={values[field._id] ?? ""}
                            error={errors[field._id] ?? ""}
                            touched={touched[field._id] ?? false}
                            onChange={handleChange}
                            onBlur={handleBlur}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {submitError && (
                <div
                  className="mt-5 flex items-center gap-2 rounded-xl border
                  border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600"
                >
                  <WarnIcon />
                  {submitError}
                </div>
              )}

              <div
                className="mt-6 flex items-center justify-between rounded-2xl
                border border-stone-200 bg-white px-6 py-4 shadow-sm"
              >
                <p className="text-xs text-stone-400">
                  {filledFields} of {totalFields} fields filled
                </p>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex min-w-30 items-center justify-center gap-2 rounded-xl
                    bg-stone-900 px-6 py-2.5 text-sm font-medium text-white transition-opacity
                    hover:opacity-85 active:opacity-75 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <SpinnerIcon />
                      Submitting…
                    </>
                  ) : (
                    "Submit form"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
