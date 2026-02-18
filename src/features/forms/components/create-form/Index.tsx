import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type {
  DragField,
  DragSection,
  FormField,
  FormSection,
} from "../../types";
import { createForm } from "../../api/forms.api";
import SectionBlock from "../common/SectionBlock";
import SectionGapDrop from "../common/SectionGapDrop";
import AddFieldDialog from "../common/AddFieldDialog";
import SectionDialog from "../common/SectionDialog";
import CustomDragLayer from "../common/CustomDragLayer";

const uid = () => Math.random().toString(36).slice(2, 9);
const makeDefaultSection = (): FormSection => ({
  id: uid(),
  title: "Default Section",
  fields: [],
});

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

const CreateFormInner = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [sections, setSections] = useState<FormSection[]>([
    makeDefaultSection(),
  ]);
  const [titleTouched, setTitleTouched] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const [addFieldDialog, setAddFieldDialog] = useState<{
    open: boolean;
    sectionId: string;
  }>({
    open: false,
    sectionId: "",
  });
  const [sectionDialog, setSectionDialog] = useState<{
    open: boolean;
    mode: "add" | "edit";
    sectionId?: string;
    initial?: string;
  }>({ open: false, mode: "add" });

  const totalFields = sections.reduce((acc, s) => acc + s.fields.length, 0);

  const titleError =
    titleTouched && !title.trim()
      ? "Form title is required."
      : titleTouched && title.trim().length < 3
        ? "Title must be at least 3 characters."
        : "";

  const handleAddField = (field: Omit<FormField, "id">, sectionId: string) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, fields: [...s.fields, { ...field, id: uid() }] }
          : s,
      ),
    );
  };

  const handleRemoveField = (sectionId: string, fieldId: string) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, fields: s.fields.filter((f) => f.id !== fieldId) }
          : s,
      ),
    );
  };

  const handleDropField = useCallback(
    (item: DragField, toSectionId: string, toIndex: number) => {
      setSections((prev) => {
        const fromSection = prev.find((s) => s.id === item.sourceSectionId);
        if (!fromSection) return prev;
        const field = fromSection.fields.find((f) => f.id === item.fieldId);
        if (!field) return prev;

        if (item.sourceSectionId === toSectionId) {
          const fields = fromSection.fields.filter((f) => f.id !== field.id);
          const insertAt = toIndex > item.sourceIndex ? toIndex - 1 : toIndex;
          const newFields = [...fields];
          newFields.splice(Math.max(0, insertAt), 0, field);
          return prev.map((s) =>
            s.id === toSectionId ? { ...s, fields: newFields } : s,
          );
        }

        return prev.map((s) => {
          if (s.id === item.sourceSectionId)
            return { ...s, fields: s.fields.filter((f) => f.id !== field.id) };
          if (s.id === toSectionId) {
            const newFields = [...s.fields];
            newFields.splice(toIndex, 0, field);
            return { ...s, fields: newFields };
          }
          return s;
        });
      });
    },
    [],
  );

  const handleDropSection = useCallback(
    (item: DragSection, toIndex: number) => {
      setSections((prev) => {
        const from = prev.findIndex((s) => s.id === item.sectionId);

        console.group("🔀 handleDropSection");
        console.log("Dragged section id   :", item.sectionId);
        console.log(
          "Sections (before)    :",
          prev.map((s, i) => `[${i}] ${s.title || "Default"}`),
        );
        console.log("from (current index) :", from);
        console.log("toIndex (gap index)  :", toIndex);

        if (from === -1) {
          console.warn("⚠️  Section not found in current state — aborting");
          console.groupEnd();
          return prev;
        }

        const to = toIndex > from ? toIndex - 1 : toIndex;
        console.log("to (normalised)      :", to);

        if (from === to) {
          console.log("✋ No-op — from === to, position unchanged");
          console.groupEnd();
          return prev;
        }

        const next = [...prev];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);

        console.log(
          "Sections (after)     :",
          next.map((s, i) => `[${i}] ${s.title || "Default"}`),
        );
        console.groupEnd();

        return next;
      });
    },
    [],
  );

  const handleAddSection = (sectionTitle: string) => {
    setSections((prev) => [
      ...prev,
      { id: uid(), title: sectionTitle, fields: [] },
    ]);
  };

  const handleEditSection = (sectionId: string, newTitle: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, title: newTitle } : s)),
    );
  };

  const handleRemoveSection = (sectionId: string) => {
    setSections((prev) => {
      const removed = prev.find((s) => s.id === sectionId);
      const rest = prev.filter((s) => s.id !== sectionId);
      if (!removed || rest.length === 0) return rest;
      return [
        { ...rest[0], fields: [...rest[0].fields, ...removed.fields] },
        ...rest.slice(1),
      ];
    });
  };

  const handleSave = async () => {
    setTitleTouched(true);
    setSaveError("");
    if (!title.trim() || title.trim().length < 3) return;
    if (totalFields === 0) {
      setSaveError("Add at least one field before saving.");
      return;
    }
    try {
      setSaving(true);
      const payload = sections.map((s) => ({
        sectionId: s.id,
        sectionTitle: s.title,
        fields: s.fields.map(({ id, ...rest }, idx) => ({
          ...rest,
          order: idx,
        })),
      }));

      await createForm({ title, sections: payload });
      navigate("/");
    } catch {
      setSaveError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-12 pb-24">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-10">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-stone-400">
            Form Builder
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900">
            Create a new form
          </h1>
        </div>

        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 p-6">
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              Form title <span className="text-rose-500">*</span>
            </label>
            <input
              className={`w-full rounded-xl border px-4 py-3 text-base text-stone-900 placeholder-stone-300 outline-none transition-all focus:ring-2 focus:ring-stone-900/10 ${
                titleError
                  ? "border-rose-400 bg-rose-50 focus:border-rose-500"
                  : "border-stone-200 bg-stone-50 focus:border-stone-900 focus:bg-white"
              }`}
              placeholder="e.g. Customer Feedback Survey"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTitleTouched(true)}
            />
            {titleError && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-500">
                <WarnIcon />
                {titleError}
              </p>
            )}
          </div>

          <div className="p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-stone-800">
                  Form sections
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    totalFields >= 20
                      ? "border-rose-200 bg-rose-50 text-rose-600"
                      : "border-stone-200 bg-stone-100 text-stone-500"
                  }`}
                >
                  {totalFields}/20 fields
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSectionDialog({ open: true, mode: "add" })}
                  className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-600 transition-all hover:border-stone-400 hover:bg-stone-50"
                >
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <rect
                      x="1"
                      y="1"
                      width="11"
                      height="11"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M6.5 4v5M4 6.5h5"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </svg>
                  Add section
                </button>

                <button
                  type="button"
                  disabled={totalFields >= 20}
                  onClick={() => {
                    setSaveError("");
                    setAddFieldDialog({
                      open: true,
                      sectionId: sections[0].id,
                    });
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition-all hover:border-stone-900 hover:bg-stone-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path
                      d="M6.5 2v9M2 6.5h9"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                  Add field
                </button>
              </div>
            </div>

            <div>
              <SectionGapDrop index={0} onDrop={handleDropSection} />
              {sections.map((section, si) => (
                <div key={section.id}>
                  <SectionBlock
                    section={section}
                    index={si}
                    totalSections={sections.length}
                    totalFields={totalFields}
                    onAddField={(sid) =>
                      setAddFieldDialog({ open: true, sectionId: sid })
                    }
                    onRemoveField={handleRemoveField}
                    onEditSection={(sid) => {
                      const s = sections.find((sec) => sec.id === sid);
                      setSectionDialog({
                        open: true,
                        mode: "edit",
                        sectionId: sid,
                        initial: s?.title,
                      });
                    }}
                    onRemoveSection={handleRemoveSection}
                    onDropField={handleDropField}
                    onDropSection={handleDropSection}
                  />
                  <SectionGapDrop index={si + 1} onDrop={handleDropSection} />
                </div>
              ))}
            </div>

            {(totalFields > 0 || sections.length > 1) && (
              <p className="mt-4 flex items-center gap-1.5 text-xs text-stone-400">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <circle
                    cx="6"
                    cy="6"
                    r="4.75"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M6 4v4M4 6h4"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
                Use the ⠿ handle to drag fields within or between sections, and
                section headers to reorder sections
              </p>
            )}
          </div>

          <div className="rounded-b-2xl border-t border-stone-100 bg-stone-50/60 px-6 py-4">
            {saveError && (
              <div className="mb-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-600">
                <WarnIcon />
                {saveError}
              </div>
            )}
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-300 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex min-w-27.5 items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-85 active:opacity-75 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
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
                    Saving…
                  </>
                ) : (
                  "Save form"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <AddFieldDialog
        isOpen={addFieldDialog.open}
        onClose={() => setAddFieldDialog((p) => ({ ...p, open: false }))}
        sections={sections}
        onAdd={handleAddField}
        defaultSectionId={addFieldDialog.sectionId}
      />
      <SectionDialog
        isOpen={sectionDialog.open}
        onClose={() => setSectionDialog((p) => ({ ...p, open: false }))}
        mode={sectionDialog.mode}
        initial={sectionDialog.initial}
        onSave={(t) => {
          if (sectionDialog.mode === "add") handleAddSection(t);
          else if (sectionDialog.sectionId)
            handleEditSection(sectionDialog.sectionId, t);
        }}
      />

      <CustomDragLayer />
    </div>
  );
};

export default CreateFormInner;
