"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { AppLayout } from "@/layouts/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { resumeService } from "@/services/resume-service";
import type { ResumeDetail, ResumeSummary } from "@/types/resume";
import { getErrorMessage } from "@/services/api-client";

function DocumentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3.75h6.5L19 9.2v11.05H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
      <path d="M13 4v5.5h5.5M8.5 13h7M8.5 16.5h7" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
    </svg>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function HomePage() {
  const [resume, setResume] = useState<File | null>(null);
  const [savedResumes, setSavedResumes] = useState<ResumeSummary[]>([]);
  const [activeResume, setActiveResume] = useState<ResumeDetail | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceResumeId = useRef<number | null>(null);
  const { status } = useAuth();

  useEffect(() => {
    if (status !== "authenticated") return;

    let active = true;
    void resumeService.list().then(
      (resumes) => {
        if (active) setSavedResumes(resumes);
      },
      (loadError) => {
        if (active) setError(getErrorMessage(loadError));
      },
    ).finally(() => {
      if (active) setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [status]);

  function chooseResume(file?: File) {
    setError("");

    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setResume(null);
      setError("Choose a PDF file to continue.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setResume(null);
      setError("The resume exceeds the 5 MB upload limit.");
      return;
    }

    setResume(file);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    chooseResume(event.target.files?.[0]);
  }

  function removeResume() {
    setResume(null);
    setError("");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function uploadResume() {
    if (!resume) return;
    if (status !== "authenticated") {
      setError("Sign in before uploading your resume.");
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      const result = await resumeService.upload(resume);
      const resumes = await resumeService.list();
      setSavedResumes(resumes);
      setActiveResume(await resumeService.get(result.resume_id));
      removeResume();
    } catch (uploadError) {
      setError(getErrorMessage(uploadError));
    } finally {
      setIsUploading(false);
    }
  }

  async function viewResume(resumeId: number) {
    setError("");
    setIsLoading(true);
    try {
      setActiveResume(await resumeService.get(resumeId));
    } catch (viewError) {
      setError(getErrorMessage(viewError));
    } finally {
      setIsLoading(false);
    }
  }

  function replaceResume(resumeId: number) {
    replaceResumeId.current = resumeId;
    replaceInput.current?.click();
  }

  async function handleReplace(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const resumeId = replaceResumeId.current;
    event.target.value = "";
    replaceResumeId.current = null;
    if (!file || resumeId === null) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file to continue.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("The resume exceeds the 5 MB upload limit.");
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      await resumeService.update(resumeId, file);
      setSavedResumes(await resumeService.list());
      setActiveResume(await resumeService.get(resumeId));
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    } finally {
      setIsUploading(false);
    }
  }

  async function deleteResume(resumeId: number) {
    setError("");
    setIsLoading(true);
    try {
      await resumeService.remove(resumeId);
      setSavedResumes(await resumeService.list());
      if (activeResume?.id === resumeId) setActiveResume(null);
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AppLayout>
      <main className="page-content">
        <section className="intro">
          <p className="eyebrow">A better way to find your next role</p>
          <h1>Find work that fits <span>you.</span></h1>
          <p className="intro-copy">
            Add your resume to get ready for personalized job matches.
          </p>
        </section>

        <section className="workspace" aria-label="Resume matching">
          <div className="resume-card">
            <div className="section-heading">
              <span className="step-number">01</span>
              <div>
                <h2>Your resume</h2>
                <p>Start with a PDF of your latest resume.</p>
              </div>
            </div>

            {resume ? (
              <div className="selected-file">
                <span className="file-icon"><DocumentIcon /></span>
                <div className="file-details">
                  <strong title={resume.name}>{resume.name}</strong>
                  <span>{formatFileSize(resume.size)} · Ready to upload</span>
                </div>
                <button className="remove-button" onClick={removeResume} type="button">
                  Remove
                </button>
              </div>
            ) : (
              <label className="upload-area" htmlFor="resume-upload">
                <span className="upload-icon"><DocumentIcon /></span>
                <span className="upload-title">Choose a resume to get started</span>
                <span className="upload-description">PDF file · Selected locally only</span>
                <span className="browse-button">Select PDF</span>
                <input
                  ref={fileInput}
                  id="resume-upload"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                />
              </label>
            )}

            {resume && (
              <button
                className="resume-action-button primary"
                type="button"
                onClick={uploadResume}
                disabled={isUploading || status !== "authenticated"}
              >
                {isUploading ? "Uploading…" : "Upload resume"}
              </button>
            )}

            {error && <p className="error-message" role="alert">{error}</p>}

            <div className="privacy-note">
              <span className="lock-icon" aria-hidden="true">⌑</span>
              <p>{status === "authenticated"
                ? "Your resume is stored securely with your account."
                : "Sign in to upload and manage your resume."}</p>
            </div>

            <input
              ref={replaceInput}
              className="replace-file-input"
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleReplace}
            />

            {status === "authenticated" && (
              <div className="saved-resumes" aria-live="polite">
                <div className="saved-resumes-heading">
                  <h3>Saved resumes</h3>
                  {isLoading && <span>Loading…</span>}
                </div>
                {savedResumes.length === 0 && !isLoading ? (
                  <p className="saved-resumes-empty">No resumes uploaded yet.</p>
                ) : (
                  savedResumes.map((savedResume) => (
                    <div className="saved-resume" key={savedResume.id}>
                      <span className="file-icon"><DocumentIcon /></span>
                      <strong title={savedResume.filename}>{savedResume.filename}</strong>
                      <div className="saved-resume-actions">
                        <button type="button" onClick={() => viewResume(savedResume.id)}>
                          View
                        </button>
                        <button type="button" onClick={() => replaceResume(savedResume.id)}>
                          Replace
                        </button>
                        <button
                          className="delete"
                          type="button"
                          onClick={() => deleteResume(savedResume.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeResume && (
              <div className="resume-preview">
                <div className="resume-preview-heading">
                  <strong>{activeResume.filename}</strong>
                  <button type="button" onClick={() => setActiveResume(null)}>
                    Close
                  </button>
                </div>
                <p>{activeResume.extracted_text}</p>
              </div>
            )}
          </div>

          <aside className="process-card" aria-labelledby="process-title">
            <div className="section-heading">
              <span className="step-number">02</span>
              <div>
                <h2 id="process-title">How matching works</h2>
                <p>Your profile is compared with each role.</p>
              </div>
            </div>

            <ol className="process-list">
              <li>
                <span className="process-icon"><DocumentIcon /></span>
                <div>
                  <strong>Understand your experience</strong>
                  <p>Extract skills and details from your resume.</p>
                </div>
              </li>
              <li>
                <span className="process-icon"><SparkleIcon /></span>
                <div>
                  <strong>Find relevant roles</strong>
                  <p>Search and rank jobs by skills and experience.</p>
                </div>
              </li>
              <li>
                <span className="process-icon explanation-icon">“</span>
                <div>
                  <strong>See why it’s a match</strong>
                  <p>Get a clear explanation for each recommendation.</p>
                </div>
              </li>
            </ol>
            <p className="process-footnote">
              Resume upload and text extraction are available now. Job matching is coming next.
            </p>
          </aside>
        </section>

        <section className="recommendations" aria-labelledby="recommendations-title">
          <div className="recommendations-heading">
            <div>
              <p className="eyebrow">Made for your next move</p>
              <h2 id="recommendations-title">Job recommendations</h2>
            </div>
            <span className="coming-soon">Not available yet</span>
          </div>
          <div className="empty-state">
            <span className="empty-icon"><SparkleIcon /></span>
            <h3>Your recommendations will appear here</h3>
            <p>
              There are no job listings yet. Once the backend is connected, you’ll see
              relevant roles and why they match your experience.
            </p>
          </div>
        </section>
      </main>
    </AppLayout>
  );
}
