export type ParsedVideoSource =
  | { kind: 'iframe'; src: string; provider: 'YouTube' | 'Streamable' }
  | { kind: 'video'; src: string; provider: 'MP4/WebM' }
  | { kind: 'local-idb'; src: string; provider: 'Video từ máy' }
  | { kind: 'unsupported'; src: string };

/**
 * Parses an IndexedDB local video ref, YouTube, Streamable, or direct video URL
 * into an embeddable player source.
 */
export function parseVideoSource(rawUrl: string): ParsedVideoSource | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('idb://')) {
    return { kind: 'local-idb', src: trimmed, provider: 'Video từ máy' };
  }

  // Direct HTML5 video or data/blob URL
  if (
    /^data:video\//i.test(trimmed) ||
    /^blob:/i.test(trimmed) ||
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(trimmed)
  ) {
    return { kind: 'video', src: trimmed, provider: 'MP4/WebM' };
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      if (id) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${id}`,
          provider: 'YouTube',
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const watchId = url.searchParams.get('v');
      if (watchId) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${watchId}`,
          provider: 'YouTube',
        };
      }
      const segments = url.pathname.split('/').filter(Boolean);
      if (
        (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live') &&
        segments[1]
      ) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${segments[1]}`,
          provider: 'YouTube',
        };
      }
    }

    if (host === 'streamable.com') {
      const parts = url.pathname.split('/').filter(Boolean);
      const id = parts[0] === 'e' ? parts[1] : parts[0];
      if (id) {
        return {
          kind: 'iframe',
          src: `https://streamable.com/e/${id}`,
          provider: 'Streamable',
        };
      }
    }
  } catch {
    // Malformed URL
  }

  return { kind: 'unsupported', src: trimmed };
}

/**
 * Resizes and compresses a local image file into a JPEG Data URL
 * so screenshots fit reliably inside browser localStorage.
 */
export function compressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
