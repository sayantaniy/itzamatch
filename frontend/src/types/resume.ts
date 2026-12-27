export type ResumeSummary = {
  id: number;
  filename: string;
};

export type ResumeDetail = ResumeSummary & {
  extracted_text: string;
};

export type ResumeUploadResult = {
  message: string;
  resume_id: number;
  filename: string;
};
