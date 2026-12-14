
export const materialCategories = [
  { label: "Notes", value: "notes" },
  { label: "PDF", value: "pdf" },
  { label: "Video", value: "video" },
  { label: "Books", value: "book" },
  { label: "Website", value: "website" },
  { label: "Presentations", value: "presentation" },
  { label: "Other", value: "other" },
];

export const allowedExtensions = [
  "pdf",
  "ppt",
  "pptx",
  "doc",
  "docx",
  "txt",
];

export const MAX_FILE_SIZE = 20 * 1024 * 1024;

export const initialMaterialForm = {
  subjectId: "",
  title: "",
  description: "",
  category: "notes",
  resourceUrl: "",
};
