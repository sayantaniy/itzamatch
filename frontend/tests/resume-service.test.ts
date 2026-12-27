import assert from "node:assert/strict";
import { test } from "node:test";
import { resumeService } from "../src/services/resume-service";

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function withMockFetch(
  handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
  run: () => Promise<void>,
) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = handler;
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test("resume service lists, fetches, replaces, and deletes resumes", async () => {
  const requests: Array<{ path: string | URL | Request; init?: RequestInit }> = [];
  await withMockFetch(async (input, init) => {
    requests.push({ path: input, init });
    if (input === "/api/resume/my-resumes") {
      return jsonResponse([{ id: 7, filename: "candidate.pdf" }]);
    }
    if (input === "/api/resume/7" && init?.method === "GET") {
      return jsonResponse({
        id: 7,
        filename: "candidate.pdf",
        extracted_text: "Candidate experience",
      });
    }
    if (input === "/api/resume/7" && init?.method === "PUT") {
      return jsonResponse({
        message: "Resume updated successfully",
        resume_id: 7,
        filename: "replacement.pdf",
      });
    }
    if (input === "/api/resume/7" && init?.method === "DELETE") {
      return jsonResponse({ message: "Resume deleted successfully" });
    }
    throw new Error(`Unexpected request: ${String(input)} ${init?.method}`);
  }, async () => {
    assert.deepEqual(await resumeService.list(), [
      { id: 7, filename: "candidate.pdf" },
    ]);
    assert.deepEqual(await resumeService.get(7), {
      id: 7,
      filename: "candidate.pdf",
      extracted_text: "Candidate experience",
    });

    const replacement = new File(["pdf"], "replacement.pdf", {
      type: "application/pdf",
    });
    assert.equal((await resumeService.update(7, replacement)).resume_id, 7);
    assert.deepEqual(await resumeService.remove(7), {
      message: "Resume deleted successfully",
    });
  });

  assert.deepEqual(
    requests.map(({ path }) => path),
    [
      "/api/resume/my-resumes",
      "/api/resume/7",
      "/api/resume/7",
      "/api/resume/7",
    ],
  );
  assert.ok(requests.every(({ init }) => init?.credentials === "include"));
});
