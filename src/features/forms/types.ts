export interface FormInput {
  id: string;
  type: InputType;
  label: string;
  placeholder: string;
  order: number;
}

export interface FormSectionData {
  sectionId: string;
  sectionTitle: string;
  fields: Omit<FormInput, "id">[];
}

export interface FormData {
  id?: string;
  title: string;
  sections: FormSectionData[];
}

export type InputType = "text" | "email" | "password" | "number" | "date";

export interface FormField {
  id: string;
  type: InputType;
  label: string;
  placeholder: string;
}

export interface FormSection {
  id: string;
  title: string;
  fields: FormField[];
}

export interface DragField {
  type: "FIELD";
  fieldId: string;
  sourceSectionId: string;
  sourceIndex: number;
}

export interface DragSection {
  type: "SECTION";
  sectionId: string;
  sourceIndex: number;
}
