
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Upload,
  FolderOpen,
  CloudUpload,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";

import MaterialStats from "../../components/academic/MaterialStats";
import MaterialForm from "../../components/academic/MaterialForm";
import MaterialCard from "../../components/academic/MaterialCard";
import MaterialFilters from "../../components/academic/MaterialFilters";

import {
  sortMaterials,
} from "../../utils/materialUtils";



function StudyMaterials() {
  const {
    data,
    saving,
    addMaterial,
    editMaterial,
    removeMaterial,
    bookmarkMaterial,
  } = useAcademic();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [editingMaterial, setEditingMaterial] =
    useState(null);

  const [deletingMaterial, setDeletingMaterial] =
    useState(null);

  const [deleteError, setDeleteError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [filters, setFilters] = useState({
    search: "",
    subject: "all",
    category: "all",
    bookmarked: false,
  });

  const {
    subjects = [],
    studyMaterials = [],
  } = data;

  const addingMaterial =
    searchParams.get("action") === "upload-notes";

  const formOpen =
    addingMaterial || Boolean(editingMaterial);

  // FILTER MATERIALS

  const filteredMaterials = sortMaterials(
    studyMaterials.filter((material) => {
      const subject = subjects.find(
        (item) => item.id === material.subjectId
      );

      const matchesSearch =
        `${material.title} ${material.description || ""} ${material.resourceUrl || ""} ${subject?.name || ""}`
          .toLowerCase()
          .includes(filters.search.toLowerCase());

      const matchesSubject =
        filters.subject === "all" ||
        String(material.subjectId) === filters.subject;

      const matchesCategory =
        filters.category === "all" ||
        material.category === filters.category;

      const matchesBookmark =
        !filters.bookmarked || material.bookmarked;

      return (
        matchesSearch &&
        matchesSubject &&
        matchesCategory &&
        matchesBookmark
      );
    })
  );

  // MODAL HANDLERS

  function openUpload() {
    setEditingMaterial(null);
    setSuccessMessage("");

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);
      params.set("action", "upload-notes");
      return params;
    });
  }

  function clearUploadAction() {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);
      params.delete("action");
      return params;
    }, { replace: true });
  }

  function openEdit(material) {
    clearUploadAction();
    setEditingMaterial(material);
    setSuccessMessage("");
  }

  function closeForm() {
    setEditingMaterial(null);
    clearUploadAction();
  }

  // SAVE MATERIAL

  async function handleSave(payload) {
    if (editingMaterial) {
      await editMaterial(
        editingMaterial.id,
        payload
      );

      setSuccessMessage(
        "Material updated successfully"
      );
    } else {
      await addMaterial(payload);

      setSuccessMessage(
        "Material added successfully"
      );
    }

    closeForm();
  }

  // DELETE MATERIAL

  async function handleDelete() {
    if (!deletingMaterial || saving) return;

    try {
      setDeleteError("");

      await removeMaterial(
        deletingMaterial.id
      );

      setDeletingMaterial(null);

      setSuccessMessage(
        "Material deleted successfully"
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-bold">
            Study Materials
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Organize and access your academic resources.
          </p>
        </div>

        <Button
          icon={Upload}
          disabled={saving || subjects.length === 0}
          onClick={openUpload}
        >
          Add Material
        </Button>

      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (
        <div
          role="status"
          className="flex justify-between bg-success-light text-success rounded-lg p-3 text-sm"
        >
          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <MaterialStats materials={studyMaterials} />

      {/* UPLOAD BANNER */}

      <Card className="border-dashed border-primary bg-primary-light">

        <div className="flex flex-col sm:flex-row items-center gap-4">

          <div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center shrink-0">

            <CloudUpload
              size={34}
              className="text-primary"
            />

          </div>

          <div className="flex-1 text-center sm:text-left">

            <h3 className="font-semibold">
              Build your personal knowledge library
            </h3>

            <p className="text-sm text-text-secondary mt-1">
              Save links to notes, videos, presentations and reference documents.
            </p>

            <p className="text-xs text-text-secondary mt-2">
              Resource links are securely associated with your account and saved in the database.
            </p>

          </div>

          <Button
            icon={Upload}
            disabled={saving || subjects.length === 0}
            onClick={openUpload}
          >
            Add Resource
          </Button>

        </div>

      </Card>

      {/* FILTERS */}

      <MaterialFilters
        subjects={subjects}
        filters={filters}
        onChange={setFilters}
      />

      <p className="text-sm text-text-secondary">
        Showing {filteredMaterials.length} of{" "}
        {studyMaterials.length} materials
      </p>

      {/* MATERIAL CARDS */}

      {filteredMaterials.length === 0 ? (

        <EmptyState
          icon={FolderOpen}
          title="No materials found"
          description="Add study resources or change your filters."
        />

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">

          {filteredMaterials.map((material) => (

            <MaterialCard
              key={material.id}
              material={material}
              subject={subjects.find(
                (item) =>
                  item.id === material.subjectId
              )}
              onEdit={openEdit}
              onDelete={(item) => {
                setDeletingMaterial(item);
                setDeleteError("");
              }}
              onBookmark={bookmarkMaterial}

              saving={saving}
            />

          ))}

        </div>

      )}

      {/* UPLOAD / EDIT MODAL */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          editingMaterial
            ? "Edit Material"
            : "Add Study Material"
        }
        description="Organize your academic documents."
      >

        {formOpen && (

          <MaterialForm
            key={editingMaterial?.id ?? "new"}
            material={editingMaterial}
            subjects={subjects}
            onSubmit={handleSave}
            onCancel={closeForm}
            saving={saving}
          />

        )}

      </Modal>

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deletingMaterial)}
        onClose={() => setDeletingMaterial(null)}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
        title="Delete Study Material"
        message="Are you sure you want to delete this study resource?"
      />

    </div>
  );
}

export default StudyMaterials;

