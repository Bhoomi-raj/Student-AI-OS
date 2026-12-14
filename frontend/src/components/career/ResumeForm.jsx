
import { useState } from "react";
import { Plus, Trash2, Download } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  initialResumeForm,
  initialSectionEntry,
  resumeTypes,
  resumeSections,
} from "../../constants/resumeOptions";

import {
  importCareerSkills,
  importCareerProjects,
} from "../../utils/resumeUtils";

function ResumeForm({
  resume,
  careerData,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() => ({
    ...structuredClone(initialResumeForm),
    ...(resume || {}),
    personalInfo: {
      ...initialResumeForm.personalInfo,
      ...(resume?.personalInfo || {}),
    },
  }));

  const [skillsText, setSkillsText] = useState(
    (resume?.skills || []).join(", ")
  );

  const [error, setError] = useState("");

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function updatePersonal(key, value) {
    setForm((previous) => ({
      ...previous,
      personalInfo: {
        ...previous.personalInfo,
        [key]: value,
      },
    }));
  }

  function addEntry(section) {
    setForm((previous) => ({
      ...previous,
      [section]: [
        ...previous[section],
        {
          ...initialSectionEntry,
          id: crypto.randomUUID(),
        },
      ],
    }));
  }

  function updateEntry(section, id, key, value) {
    setForm((previous) => ({
      ...previous,
      [section]: previous[section].map(
        (item) =>
          item.id === id
            ? { ...item, [key]: value }
            : item
      ),
    }));
  }

  function removeEntry(section, id) {
    setForm((previous) => ({
      ...previous,
      [section]: previous[section].filter(
        (item) => item.id !== id
      ),
    }));
  }

  function handleImportSkills() {
    const existing = skillsText
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    const imported = importCareerSkills(
      careerData?.skills
    );

    setSkillsText(
      [...new Set([...existing, ...imported])]
        .join(", ")
    );
  }

  function handleImportProjects() {
    const imported = importCareerProjects(
      careerData?.projects
    );

    setForm((previous) => {
      const existing = new Set(
        previous.projects.map(
          (project) => project.title.toLowerCase()
        )
      );

      return {
        ...previous,
        projects: [
          ...previous.projects,
          ...imported.filter(
            (project) =>
              !existing.has(project.title.toLowerCase())
          ),
        ],
      };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      await onSubmit({
        ...form,
        skills: skillsText
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
    } catch (error) {
      setError(error.message || "Unable to save resume");
    }
  }

  const personalFields = [
    { key: "fullName", label: "Full Name" },
    { key: "email", label: "Email", type: "email" },
    { key: "phone", label: "Phone", type: "tel" },
    { key: "location", label: "Location" },
    { key: "linkedin", label: "LinkedIn URL", type: "url" },
    { key: "github", label: "GitHub URL", type: "url" },
    { key: "portfolio", label: "Portfolio URL", type: "url" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      <Input
        label="Resume Title"
        value={form.title}
        required
        maxLength={150}
        disabled={saving}
        placeholder="Software Engineer Resume"
        onChange={(event) =>
          update("title", event.target.value)
        }
      />

      <Input
        label="Target Role"
        value={form.targetRole}
        disabled={saving}
        placeholder="Software Engineering Intern"
        onChange={(event) =>
          update("targetRole", event.target.value)
        }
      />

      <Select
        label="Resume Type"
        options={resumeTypes}
        value={form.type}
        disabled={saving}
        onChange={(event) =>
          update("type", event.target.value)
        }
      />

      {/* PERSONAL INFORMATION */}

      <section className="space-y-4 border-t border-border pt-5">

        <h3 className="font-bold">
          Personal Information
        </h3>

        {personalFields.map((field) => (
          <Input
            key={field.key}
            label={field.label}
            type={field.type || "text"}
            value={form.personalInfo[field.key]}
            disabled={saving}
            onChange={(event) =>
              updatePersonal(
                field.key,
                event.target.value
              )
            }
          />
        ))}

      </section>

      {/* SUMMARY */}

      <section className="space-y-3 border-t border-border pt-5">

        <h3 className="font-bold">
          Professional Summary
        </h3>

        <textarea
          aria-label="Professional summary"
          rows={4}
          value={form.summary}
          disabled={saving}
          onChange={(event) =>
            update("summary", event.target.value)
          }
          placeholder="Write a concise professional summary..."
          className="w-full border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
        />

      </section>

      {/* SKILLS */}

      <section className="space-y-3 border-t border-border pt-5">

        <div className="flex flex-wrap items-center justify-between gap-2">

          <h3 className="font-bold">
            Technical Skills
          </h3>

          <Button
            variant="outline"
            size="sm"
            icon={Download}
            disabled={saving}
            onClick={handleImportSkills}
          >
            Import Skills
          </Button>

        </div>

        <textarea
          aria-label="Technical skills"
          rows={3}
          value={skillsText}
          disabled={saving}
          onChange={(event) =>
            setSkillsText(event.target.value)
          }
          placeholder="C++, Python, FastAPI, React, SQL"
          className="w-full border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
        />

        <p className="text-xs text-text-secondary">
          Separate skills using commas.
        </p>

      </section>

      {/* DYNAMIC RESUME SECTIONS */}

      {resumeSections.map((section) => (
        <section
          key={section.key}
          className="space-y-4 border-t border-border pt-5"
        >

          <div className="flex flex-wrap items-center justify-between gap-2">

            <h3 className="font-bold">
              {section.label}
            </h3>

            <div className="flex flex-wrap gap-2">

              {section.key === "projects" && (
                <Button
                  size="sm"
                  variant="outline"
                  icon={Download}
                  disabled={saving}
                  onClick={handleImportProjects}
                >
                  Import
                </Button>
              )}

              <Button
                size="sm"
                variant="outline"
                icon={Plus}
                disabled={saving}
                onClick={() =>
                  addEntry(section.key)
                }
              >
                Add
              </Button>

            </div>

          </div>

          {!form[section.key].length && (
            <p className="text-sm text-text-muted">
              No entries added.
            </p>
          )}

          {form[section.key].map((item) => (
            <div
              key={item.id}
              className="border border-border rounded-xl p-4 space-y-3"
            >

              <div className="flex justify-between items-center">

                <span className="text-xs font-medium text-text-secondary">
                  {section.label} Entry
                </span>

                <button
                  type="button"
                  aria-label={`Remove ${section.label} entry`}
                  disabled={saving}
                  onClick={() =>
                    removeEntry(section.key, item.id)
                  }
                  className="text-text-muted hover:text-danger"
                >
                  <Trash2 size={16} />
                </button>

              </div>

              <Input
                label={
                  section.key === "education"
                    ? "Degree"
                    : section.key === "experience"
                    ? "Job Title"
                    : "Title"
                }
                value={item.title}
                required
                disabled={saving}
                onChange={(event) =>
                  updateEntry(
                    section.key,
                    item.id,
                    "title",
                    event.target.value
                  )
                }
              />

              <Input
                label={
                  section.key === "education"
                    ? "College / University"
                    : section.key === "experience"
                    ? "Company"
                    : "Subtitle / Technologies"
                }
                value={item.subtitle}
                disabled={saving}
                onChange={(event) =>
                  updateEntry(
                    section.key,
                    item.id,
                    "subtitle",
                    event.target.value
                  )
                }
              />

              <Input
                label="Duration / Date"
                value={item.period}
                disabled={saving}
                placeholder="2025 - 2029"
                onChange={(event) =>
                  updateEntry(
                    section.key,
                    item.id,
                    "period",
                    event.target.value
                  )
                }
              />

              <textarea
                aria-label={`${section.label} description`}
                rows={3}
                value={item.description}
                disabled={saving}
                onChange={(event) =>
                  updateEntry(
                    section.key,
                    item.id,
                    "description",
                    event.target.value
                  )
                }
                placeholder="Describe responsibilities, results or achievements..."
                className="w-full border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
              />

            </div>
          ))}

        </section>
      ))}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">

        <Button
          variant="outline"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : resume
            ? "Update Resume"
            : "Create Resume"}
        </Button>

      </div>

    </form>
  );
}

export default ResumeForm;
