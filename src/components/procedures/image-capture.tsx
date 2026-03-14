"use client";

import { Camera, ImageIcon, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

type ImageCaptureProps = {
  procedureId: string;
  initialImages: { id: string; filename: string; storageUrl: string }[];
};

export function ImageCapture({ procedureId, initialImages }: ImageCaptureProps) {
  const [images, setImages] = useState(initialImages);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  async function toDataUrl(file: File) {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be under 5 MB.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const storageUrl = await toDataUrl(file);
      const response = await fetch(`/api/procedures/${procedureId}/images`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          filename: file.name,
          storageUrl,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result) {
        toast.error("Unable to upload image.");
        return;
      }

      setImages((current) => [...current, result]);
      toast.success("Image uploaded.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  async function removeImage(id: string) {
    setIsDeletingId(id);

    try {
      const response = await fetch(`/api/procedures/${procedureId}/images?imageId=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        toast.error("Unable to remove image.");
        return;
      }

      setImages((current) => current.filter((image) => image.id !== id));
      toast.success("Image removed.");
    } finally {
      setIsDeletingId(null);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Medical Images</h3>
          <p className="mt-1 text-sm text-slate-500">Capture, upload, and review procedure images.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm text-white">
          <Camera className="size-4" />
          {isUploading ? "Uploading..." : "Add image"}
          <input className="hidden" type="file" accept="image/*" capture="environment" onChange={handleFileChange} disabled={isUploading} />
        </label>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image) => (
          <div key={image.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.storageUrl} alt={image.filename} className="h-36 w-full object-cover" />
            <div className="flex items-center justify-between p-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-slate-800">{image.filename}</div>
                <div className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                  <ImageIcon className="size-3" />
                  Captured
                </div>
              </div>
              <button
                type="button"
                className="rounded-full border border-slate-200 p-2 text-slate-500"
                onClick={() => removeImage(image.id)}
                disabled={isDeletingId === image.id}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
