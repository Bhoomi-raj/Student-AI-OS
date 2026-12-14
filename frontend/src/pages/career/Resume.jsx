
import {
  useState,
  useMemo,
  useEffect,
  useRef,
} from "react";

import {
  Plus,
  Upload,
  FileText,
  Download,
} from "lucide-react";

import useCareer from "../../hooks/useCareer";

import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import ResumeStats from "../../components/career/ResumeStats";
import ResumeForm from "../../components/career/ResumeForm";
import ResumeCard from "../../components/career/ResumeCard";
import ResumePreview from "../../components/career/ResumePreview";
import ResumeAnalysis from "../../components/career/ResumeAnalysis";
import ResumeUpload from "../../components/career/ResumeUpload";

import {
  getResumeStatistics,
  sortResumes,
} from "../../utils/resumeUtils";

import {
  getResumeFile,
} from "../../services/careerService";

function Resume() {
  const {
    data,
    saving,
    addResume,
    addUploadedResume,
    editResume,
    copyResume,
    changePrimaryResume,
    removeResume,
  } = useCareer();

  const resumes = data?.resumes || [];

  const [formOpen, setFormOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);

  const [previewResume, setPreviewResume] = useState(null);
  const [pdfUrl, setPdfUrl] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [error, setError] = useState("");

  const previewRequest = useRef(0);

  const statistics = useMemo(
    () => getResumeStatistics(resumes),
    [resumes]
  );

  const visibleResumes = useMemo(
    () => sortResumes(resumes),
    [resumes]
  );

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  useEffect(() => {
    return () => {
      previewRequest.current += 1;
    };
  }, []);

  function openCreateForm() {
    setSelectedResume(null);
    setFormOpen(true);
  }

  function openEditForm(resume) {
    setSelectedResume(resume);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setSelectedResume(null);
  }

  async function handleSubmit(payload) {
    if (selectedResume) {
      await editResume(selectedResume.id, payload);
    } else {
      await addResume(payload);
    }

    closeForm();
  }

  async function handleUpload(payload, file) {
    await addUploadedResume(payload, file);

    setUploadOpen(false);
  }

  async function handleAction(operation) {
    setError("");

    try {
      await operation();
    } catch (error) {
      setError(error.message || "Operation failed");
    }
  }

  async function handlePreview(resume) {
    const requestId = ++previewRequest.current;

    setError("");
    setPdfUrl("");
    setPreviewResume(null);

    try {
      if (resume.source === "upload") {
        const file = await getResumeFile(resume.id);

        if (requestId !== previewRequest.current) {
          return;
        }

        setPdfUrl(URL.createObjectURL(file));
      }

      if (requestId === previewRequest.current) {
        setPreviewResume(resume);
      }
    } catch (error) {
      if (requestId === previewRequest.current) {
        setError(error.message);
      }
    }
  }

  function closePreview() {
    previewRequest.current += 1;
    setPreviewResume(null);
    setPdfUrl("");
  }

  async function handleDownload(resume) {
    await handleAction(async () => {
      const file = await getResumeFile(resume.id);

      const url = URL.createObjectURL(file);

      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = resume.fileName || "resume.pdf";

      document.body.appendChild(anchor);

      anchor.click();
      anchor.remove();

      setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );
    });
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleteError("");

    try {
      await removeResume(deleteTarget.id);
      setDeleteTarget(null);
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
            Resume Management
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Build and manage professional resumes.
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          <Button
            variant="outline"
            icon={Upload}
            disabled={saving}
            onClick={() => setUploadOpen(true)}
          >
            Upload PDF
          </Button>

          <Button
            icon={Plus}
            disabled={saving}
            onClick={openCreateForm}
          >
            Create Resume
          </Button>

        </div>

      </div>

      {/* STATISTICS */}

      <ResumeStats statistics={statistics} />

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {/* RESUME COLLECTION */}

      <h3 className="font-semibold">
        Your Resumes
      </h3>

      {!visibleResumes.length ? (
        <EmptyState
          icon={FileText}
          title="No resumes yet"
          description="Create a professional resume or upload an existing PDF."
          actionLabel="Create Resume"
          onAction={openCreateForm}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">

          {visibleResumes.map((resume) => (
            <ResumeCard
              key={resume.id}
              resume={resume}
              saving={saving}
              onEdit={openEditForm}
              onPreview={handlePreview}
              onDownload={handleDownload}
              onDuplicate={(id) =>
                handleAction(() => copyResume(id))
              }
              onPrimary={(id) =>
                handleAction(() =>
                  changePrimaryResume(id)
                )
              }
              onDelete={(resume) => {
                setDeleteError("");
                setDeleteTarget(resume);
              }}
            />
          ))}

        </div>
      )}

      {/* ANALYSIS */}

      <ResumeAnalysis
        resume={statistics.primary}
      />

      {/* CREATE / EDIT */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={
          selectedResume
            ? "Edit Resume"
            : "Create Resume"
        }
        busy={saving}
      >

        {formOpen && (
          <ResumeForm
            key={selectedResume?.id ?? "new"}
            resume={selectedResume}
            careerData={data}
            saving={saving}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        )}

      </Modal>

      {/* PDF UPLOAD */}

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Resume"
        busy={saving}
      >

        {uploadOpen && (
          <ResumeUpload
            saving={saving}
            onSubmit={handleUpload}
            onCancel={() => setUploadOpen(false)}
          />
        )}

      </Modal>

      {/* PREVIEW */}

      <Modal
        open={Boolean(previewResume)}
        onClose={closePreview}
        title={previewResume?.title || "Resume Preview"}
      >

        {previewResume && (
          <div className="space-y-4">

            {previewResume.source === "upload" ? (
              <>

                {pdfUrl && (
                  <iframe
                    src={pdfUrl}
                    title="Uploaded resume preview"
                    className="w-full h-[65vh] border border-border rounded-lg"
                  />
                )}

                <Button
                  icon={Download}
                  onClick={() =>
                    handleDownload(previewResume)
                  }
                >
                  Download PDF
                </Button>

              </>
            ) : (
              <>

                <div className="flex justify-end">

                  <Button
                    icon={Download}
                    onClick={() => window.print()}
                  >
                    Save as PDF
                  </Button>

                </div>

                <div className="border border-border">

                  <ResumePreview
                    resume={previewResume}
                  />

                </div>

              </>
            )}

          </div>
        )}

      </Modal>

      {/* DELETE */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Resume"
        message={`Delete "${deleteTarget?.title || ""}" permanently?`}
        onClose={() => {
          if (!saving) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={saving}
        error={deleteError}
      />

    </div>
  );
}

export default Resume;
