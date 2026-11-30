const button = document.getElementById("save");
const status = document.getElementById("status");

const mimeExtensions = {
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/svg+xml": "svg",
  "image/tiff": "tif",
  "image/webp": "webp",
  "image/x-icon": "ico"
};

function extensionFromUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    return pathname.match(/\.([a-z0-9]{1,10})$/i)?.[1] ?? null;
  } catch {
    return null;
  }
}

function extensionFromMimeType(contentType, url) {
  const mimeType = contentType.split(";")[0].trim().toLowerCase();
  if (mimeType === "image/jpeg") {
    const urlExtension = extensionFromUrl(url)?.toLowerCase();
    return urlExtension === "jpeg" ? "jpeg" : "jpg";
  }
  return mimeExtensions[mimeType] ?? null;
}

button.addEventListener("click", async () => {
  button.disabled = true;
  status.textContent = "Finding and saving images…";

  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error("No active tab was found.");

    const [injection] = await browser.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => Array.from(document.images)
        .filter((img) => {
          const style = getComputedStyle(img);
          const rect = img.getBoundingClientRect();
          return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0
            && style.display !== "none"
            && style.visibility !== "hidden"
            && style.opacity !== "0"
            && rect.width > 0 && rect.height > 0;
        })
        .map((img) => img.currentSrc || img.src)
        .filter((url) => url && /^https?:\/\//i.test(url))
    });

    const urls = injection?.result ?? [];
    if (urls.length === 0) throw new Error("No loaded page images were found.");

    let saved = 0;
    let failed = 0;

    for (let i = 0; i < urls.length; i++) {
      let objectUrl;
      try {
        const response = await fetch(urls[i], { credentials: "include" });
        if (!response.ok) throw new Error(`Image request failed: HTTP ${response.status}`);

        const blob = await response.blob();
        const extension = extensionFromMimeType(response.headers.get("content-type") ?? "", urls[i])
          ?? extensionFromUrl(urls[i])
          ?? "img";
        objectUrl = URL.createObjectURL(blob);

        const number = String(i + 1).padStart(3, "0");
        const downloadId = await browser.downloads.download({
          url: objectUrl,
          filename: `page-images/image_${number}.${extension}`,
          conflictAction: "uniquify",
          saveAs: false
        });

        const onChanged = (delta) => {
          if (delta.id === downloadId &&
              (delta.state?.current === "complete" || delta.state?.current === "interrupted")) {
            browser.downloads.onChanged.removeListener(onChanged);
            URL.revokeObjectURL(objectUrl);
          }
        };
        browser.downloads.onChanged.addListener(onChanged);
        saved++;
      } catch {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        failed++;
      }
    }

    status.textContent = failed
      ? `Saved ${saved} image(s); ${failed} failed.`
      : `Saved ${saved} image(s).`;
  } catch (error) {
    status.textContent = `Error: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});
