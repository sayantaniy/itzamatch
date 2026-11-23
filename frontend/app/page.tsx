"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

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

function MatchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9.3 14.7 7.6 16.4a4 4 0 0 1-5.7-5.7l4-4a4 4 0 0 1 5.7 0" />
      <path d="m14.7 9.3 1.7-1.7a4 4 0 0 1 5.7 5.7l-4 4a4 4 0 0 1-5.7 0" />
      <path d="m8.5 15.5 7-7" />
    </svg>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Home() {
  const [resume, setResume] = useState<File | null>(null);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  function chooseResume(file?: File) {
    setError("");

    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setResume(null);
      setError("Choose a PDF file to continue.");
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

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="ItzAmatch home">
          <span className="brand-mark">
            <MatchIcon />
          </span>
          <span>ItzAmatch</span>
        </a>
        <span className="development-badge">
          <span className="status-dot" />
          In development
        </span>
      </header>

      <div className="page-content">
        <section className="intro">
          <p className="eyebrow">A better way to find your next role</p>
          <h1>Find work that fits <span>you.</span></h1>
          <p className="intro-copy">
            Add your resume to get started. Your skills and experience will be matched
            with relevant opportunities once recommendations are available.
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
                  <span>{formatFileSize(resume.size)} · Selected on this device</span>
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

            {error && <p className="error-message" role="alert">{error}</p>}

            <div className="privacy-note">
              <span className="lock-icon" aria-hidden="true">⌑</span>
              <p>Your resume stays on this device. Upload and analysis aren’t connected yet.</p>
            </div>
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
              Resume processing and job matching will be available when the backend is ready.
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
      </div>

      <footer className="footer">
        <span>ItzAmatch</span>
        <span>Thoughtful matches. Better next steps.</span>
      </footer>
    </main>
  );
}
