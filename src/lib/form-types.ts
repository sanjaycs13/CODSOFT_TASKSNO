export type FieldType = "text" | "email" | "password" | "number" | "date" | "time" | "select" | "textarea" | "checkbox";
export type Option = { value: string; label: string };
export type Field = {
  name: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  options?: Option[];
  placeholder?: string;
  hint?: string;
  step?: string;
  wide?: boolean;
};
export type FormValues = Record<string, string | boolean>;
export type FormState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};
export type FormAction = (prev: FormState, formData: FormData) => Promise<FormState>;
