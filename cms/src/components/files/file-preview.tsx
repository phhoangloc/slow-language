import { FileText, Music } from "lucide-react";
import { formatSize, isAudioExtension, isImageExtension } from "@/lib/files/format";

interface FilePreviewProps {
  name: string;
  extension: string;
  sizeBytes: number;
  /** Address of the image, when it can be shown. Ignored for other types. */
  src: string | null;
}

/**
 * Preview of one file (FR-69, FR-70): the image itself for image types; for any other type, the
 * file icon with the name and the size.
 */
export function FilePreview({ name, extension, sizeBytes, src }: FilePreviewProps) {
  if (isImageExtension(extension) && src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- files are served by the backend, not optimised by Next.js
      <img src={src} alt={name} className="max-h-64 max-w-full self-start object-contain" />
    );
  }
  return (
    <div className="flex items-center gap-3 border border-neutral-400 p-4 text-sm">
      {isAudioExtension(extension) ? (
        <Music size={28} aria-hidden="true" className="text-neutral-700" />
      ) : (
        <FileText size={28} aria-hidden="true" className="text-neutral-700" />
      )}
      <span className="flex flex-col">
        <span>{name}</span>
        <span className="text-neutral-600">{formatSize(sizeBytes)}</span>
      </span>
    </div>
  );
}
