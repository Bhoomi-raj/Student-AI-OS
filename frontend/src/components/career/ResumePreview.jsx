
import "../../styles/resume.css";

function ResumePreview({ resume }) {
  const personal = resume.personalInfo || {};

  const contacts = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.github,
    personal.portfolio,
  ].filter(Boolean);

  const sections = [
    { key: "education", label: "Education" },
    { key: "experience", label: "Experience" },
    { key: "projects", label: "Projects" },
    { key: "achievements", label: "Achievements" },
    { key: "certifications", label: "Certifications" },
  ];

  function renderSection(section) {
    const entries = resume[section.key] || [];

    if (!entries.length) return null;

    return (
      <section
        key={section.key}
        className="resume-section"
      >

        <h2>{section.label}</h2>

        {entries.map((item) => (
          <div
            key={item.id}
            className="resume-entry"
          >

            <div className="resume-entry-heading">
              <strong>{item.title}</strong>
              <span>{item.period}</span>
            </div>

            {item.subtitle && (
              <p className="resume-subtitle">
                {item.subtitle}
              </p>
            )}

            {item.description && (
              <p className="resume-description">
                {item.description}
              </p>
            )}

          </div>
        ))}

      </section>
    );
  }

  return (
    <article
      id="printable-resume"
      className="resume-document"
    >

      <header className="resume-header">

        <h1>
          {personal.fullName || "Your Name"}
        </h1>

        {resume.targetRole && (
          <p className="resume-role">
            {resume.targetRole}
          </p>
        )}

        <p className="resume-contacts">
          {contacts.join(" | ")}
        </p>

      </header>

      {resume.summary && (
        <section className="resume-section">

          <h2>Professional Summary</h2>

          <p className="resume-description">
            {resume.summary}
          </p>

        </section>
      )}

      {renderSection(sections[0])}

      {Boolean(resume.skills?.length) && (
        <section className="resume-section">

          <h2>Technical Skills</h2>

          <p>{resume.skills.join(", ")}</p>

        </section>
      )}

      {sections.slice(1).map(renderSection)}

    </article>
  );
}

export default ResumePreview;
