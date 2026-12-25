const applicationOrigin = "https://itzamatch.invalid";

export function getSafeReturnTo(destination?: string) {
  if (!destination?.startsWith("/")) return "/";

  try {
    const url = new URL(destination, applicationOrigin);
    if (url.origin !== applicationOrigin) return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
