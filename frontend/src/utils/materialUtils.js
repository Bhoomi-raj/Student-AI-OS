
import {
  allowedExtensions,
  MAX_FILE_SIZE,
} from "../constants/materialOptions";

export function getFileExtension(fileName = "") {
  return String(fileName || "")
    .split(".")
    .pop()
    .toLowerCase();
}

export function formatFileSize(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];

  const index = Math.max(
    0,
    Math.min(
      Math.floor(Math.log(bytes) / Math.log(1024)),
      units.length - 1
    )
  );

  return `${(
    bytes / Math.pow(1024, index)
  ).toFixed(1)} ${units[index]}`;
}

export function validateMaterialFile(file) {
  if (!file) {
    throw new Error("Please select a file");
  }

  const extension = getFileExtension(file.name);

  if (!allowedExtensions.includes(extension)) {
    throw new Error("Unsupported file format");
  }

  if (file.size === 0) {
    throw new Error("The selected file is empty");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size cannot exceed 20 MB");
  }

  return true;
}

export function isValidResourceUrl(value) {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(
      url.protocol
    );
  } catch {
    return false;
  }
}

export function getMaterialStatistics(materials = []) {
  return {
    total: materials.length,

    notes: materials.filter(
      (item) => item.category === "notes"
    ).length,

    bookmarked: materials.filter(
      (item) => item.bookmarked
    ).length,

    links: materials.filter(
      (item) =>
        isValidResourceUrl(item.resourceUrl)
    ).length,

    totalSize: materials.reduce(
      (sum, item) =>
        sum + (Number(item.fileSize) || 0),
      0
    ),
  };
}

export function getMaterialColor(extension) {
  const colors = {
    pdf: "#DC2626",
    ppt: "#D97706",
    pptx: "#D97706",
    doc: "#2563EB",
    docx: "#2563EB",
    txt: "#64748B",
    video: "#7C3AED",
    book: "#059669",
    website: "#0284C7",
    notes: "#2563EB",
  };

  return colors[extension] || "#64748B";
}

function getTimestamp(value) {
  if (!value) return 0;

  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;
}

export function sortMaterials(materials = []) {
  return [...materials].sort(
    (a, b) =>
      getTimestamp(b.createdAt) -
      getTimestamp(a.createdAt)
  );
}
