
import { useState } from "react";
import { Link2, Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

const categories = [
  { label: "Notes", value: "notes" },
  { label: "PDF", value: "pdf" },
  { label: "Video", value: "video" },
  { label: "Book", value: "book" },
  { label: "Website", value: "website" },
  { label: "Presentation", value: "presentation" },
  { label: "Other", value: "other" },
];

function MaterialForm({
  subjects = [],
  material,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() => ({
    subjectId: subjects[0]?.id ?? "",
    title: "",
    description: "",
    category: "notes",
    resourceUrl: "",
    ...material,
    resourceUrl: material?.resourceUrl || "",
  }));

  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    try {
      if (!form.title.trim()) {
        throw new Error("Material title is required");
      }

      if (
        !subjects.some(
          (subject) =>
            subject.id === Number(form.subjectId)
        )
      ) {
        throw new Error("Select a valid subject");
      }

      let url;

      try {
        url = new URL(form.resourceUrl.trim());
      } catch {
        throw new Error("Enter a valid resource URL");
      }

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error(
          "Only HTTP and HTTPS links are supported"
        );
      }

      await onSubmit({
        subjectId: Number(form.subjectId),
        title: form.title.trim(),
        description: form.description?.trim() || "",
        category: form.category,
        resourceUrl: url.href,
      });
    } catch (error) {
      setError(error.message || "Unable to save material");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset disabled={saving} className="space-y-4">

        <div className="border-2 border-dashed border-primary bg-primary-light rounded-xl p-5 text-center">
          <Link2
            size={36}
            className="mx-auto text-primary mb-3"
          />

          <p className="font-semibold">
            Add a Study Resource
          </p>

          <p className="text-xs text-text-secondary mt-2">
            Save links to Google Drive, PDFs, videos,
            websites and other learning resources.
          </p>
        </div>

        <Input
          label="Material Title"
          required
          maxLength={255}
          placeholder="Enter resource title"
          value={form.title}
          onChange={(event) =>
            updateField("title", event.target.value)
          }
        />

        <Input
          label="Resource URL"
          type="url"
          required
          placeholder="https://example.com/notes"
          value={form.resourceUrl}
          onChange={(event) =>
            updateField("resourceUrl", event.target.value)
          }
        />

        <Select
          label="Subject"
          value={form.subjectId}
          disabled={Boolean(material)}
          options={subjects.map((subject) => ({
            label: subject.name,
            value: subject.id,
          }))}
          onChange={(event) =>
            updateField("subjectId", event.target.value)
          }
        />

        <Select
          label="Category"
          options={categories}
          value={form.category}
          onChange={(event) =>
            updateField("category", event.target.value)
          }
        />

        <div>
          <label
            htmlFor="material-description"
            className="block text-sm font-medium mb-2"
          >
            Description
          </label>

          <textarea
            id="material-description"
            rows={3}
            value={form.description || ""}
            placeholder="Describe this study resource..."
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            className="w-full border border-border rounded-lg p-3 text-sm bg-surface"
          />
        </div>

      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-border pt-4">

        <Button
          variant="outline"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          icon={Save}
          disabled={saving || subjects.length === 0}
        >
          {saving
            ? "Saving..."
            : material
              ? "Save Changes"
              : "Add Material"}
        </Button>

      </div>
    </form>
  );
}

export default MaterialForm;
