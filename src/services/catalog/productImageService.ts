import { apiOrigin } from "@/lib/apiClient";

export async function uploadProductImageToS3(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${apiOrigin()}/api/v1/admin/products/upload-image`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || "Image upload failed");
  }
  const body = data as { success?: boolean; data?: { url: string } };
  const url = body.data?.url;
  if (!url) throw new Error("No URL returned from upload");
  return url;
}
