import { apiRequest, ApiError } from "./api-client";
import type {
  ResumeDetail,
  ResumeSummary,
  ResumeUploadResult,
} from "../types/resume";

const resumeApiPrefix = "/api/resume";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseSummary(payload: unknown): ResumeSummary {
  if (
    !isRecord(payload) ||
    typeof payload.id !== "number" ||
    typeof payload.filename !== "string"
  ) {
    throw new ApiError("The server returned an invalid resume.");
  }

  return { id: payload.id, filename: payload.filename };
}

function parseDetail(payload: unknown): ResumeDetail {
  if (
    !isRecord(payload) ||
    typeof payload.id !== "number" ||
    typeof payload.filename !== "string" ||
    typeof payload.extracted_text !== "string"
  ) {
    throw new ApiError("The server returned an invalid resume.");
  }

  return {
    id: payload.id,
    filename: payload.filename,
    extracted_text: payload.extracted_text,
  };
}

function parseUpload(payload: unknown): ResumeUploadResult {
  if (
    !isRecord(payload) ||
    typeof payload.message !== "string" ||
    typeof payload.resume_id !== "number" ||
    typeof payload.filename !== "string"
  ) {
    throw new ApiError("The server returned an invalid upload response.");
  }

  return {
    message: payload.message,
    resume_id: payload.resume_id,
    filename: payload.filename,
  };
}

async function uploadFile(path: string, file: File, method: "POST" | "PUT") {
  const form = new FormData();
  form.set("file", file);

  return parseUpload(
    await apiRequest(
      path,
      { method, body: form },
      resumeApiPrefix,
    ),
  );
}

export const resumeService = {
  async list(): Promise<ResumeSummary[]> {
    const payload = await apiRequest(
      "/my-resumes",
      { method: "GET" },
      resumeApiPrefix,
    );
    if (!Array.isArray(payload)) {
      throw new ApiError("The server returned an invalid resume list.");
    }
    return payload.map(parseSummary);
  },

  async upload(file: File) {
    return uploadFile("/upload", file, "POST");
  },

  async get(resumeId: number) {
    return parseDetail(
      await apiRequest(
        `/${resumeId}`,
        { method: "GET" },
        resumeApiPrefix,
      ),
    );
  },

  async update(resumeId: number, file: File) {
    return uploadFile(`/${resumeId}`, file, "PUT");
  },

  async remove(resumeId: number): Promise<{ message: string }> {
    const payload = await apiRequest(
      `/${resumeId}`,
      { method: "DELETE" },
      resumeApiPrefix,
    );
    if (!isRecord(payload) || typeof payload.message !== "string") {
      throw new ApiError("The server returned an invalid delete response.");
    }
    return { message: payload.message };
  },
};
