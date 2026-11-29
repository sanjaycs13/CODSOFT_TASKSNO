import type { Field, Option } from "@/lib/form-types";

const GENDERS: Option[] = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

export function studentFields(o: { departments: Option[]; classes: Option[]; create: boolean }): Field[] {
  return [
    { name: "name", label: "Full name", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "studentCode", label: "Student ID", required: true, placeholder: "STU-2026-006" },
    {
      name: "password", label: o.create ? "Initial password" : "New password", type: "password", required: o.create,
      hint: o.create ? "At least 8 characters. Share it with the student securely." : "Leave blank to keep the current password.",
    },
    { name: "dateOfBirth", label: "Date of birth", type: "date", required: true },
    { name: "gender", label: "Gender", type: "select", required: true, options: GENDERS },
    { name: "phone", label: "Phone number" },
    { name: "admissionDate", label: "Admission date", type: "date", required: true },
    { name: "departmentId", label: "Department", type: "select", required: true, options: o.departments },
    { name: "classId", label: "Class", type: "select", required: true, options: o.classes, hint: "The academic year follows the class." },
    { name: "guardianName", label: "Parent / guardian name", required: true },
    { name: "guardianPhone", label: "Parent / guardian contact", required: true },
    { name: "address", label: "Address", type: "textarea", wide: true },
  ];
}

export function teacherFields(o: { departments: Option[]; create: boolean }): Field[] {
  return [
    { name: "name", label: "Full name", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "employeeCode", label: "Employee ID", required: true, placeholder: "TCH-003" },
    {
      name: "password", label: o.create ? "Initial password" : "New password", type: "password", required: o.create,
      hint: o.create ? "At least 8 characters. Share it with the teacher securely." : "Leave blank to keep the current password.",
    },
    { name: "phone", label: "Phone number" },
    { name: "qualification", label: "Qualification" },
    { name: "departmentId", label: "Department", type: "select", options: o.departments },
    { name: "joinedAt", label: "Joining date", type: "date", required: true },
  ];
}
