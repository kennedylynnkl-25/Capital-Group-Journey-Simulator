// Saves a generated file. Inside a Claude artifact preview, downloads go through the host's save prompt;
// everywhere else (the published site, local dev) it is an ordinary browser download.
type Saver = { save: (r: { filename: string; data: Blob }) => Promise<unknown> };
type ClaudeHost = { use: (name: string) => Promise<unknown> };

export async function saveFile(filename: string, data: Blob): Promise<void> {
  const host = (globalThis as { claude?: ClaudeHost }).claude;
  if (host && typeof host.use === "function") {
    const downloads = (await host.use("downloads")) as Saver | null;
    if (downloads) {
      await downloads.save({ filename, data });
      return;
    }
  }
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
