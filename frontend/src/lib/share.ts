/** What happened when we tried to share: the share window opened, the link was copied, or neither worked. */
export type ShareOutcome = "shared" | "copied" | "failed";

/** Opens the phone's share window. Where there is none (most desktops), copies the link instead. */
export async function shareLink(data: { title: string; text: string; url: string }): Promise<ShareOutcome> {
  if (navigator.share) {
    // Closing the share window throws: that is fine, nothing to do.
    await navigator.share(data).catch(() => {});
    return "shared";
  }
  try {
    await navigator.clipboard.writeText(data.url);
    return "copied";
  } catch {
    return "failed";
  }
}

/** Shares an image file (on phones this reaches Instagram Stories). Where files can't be shared, downloads it. */
export async function shareOrDownloadFile(file: File): Promise<"shared" | "downloaded"> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (error) {
      // The visitor closed the share window: stop here. Any other error: fall back to a download.
      if (error instanceof DOMException && error.name === "AbortError") return "shared";
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "downloaded";
}
