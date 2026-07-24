"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { FlaskConical, X, Loader2, Upload } from "lucide-react";

const schema = z.object({
  resultSummary: z.string().min(1, "Summary is required"),
  reportFileUrl: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  labTestId: string;
  testName: string;
}

export function UploadLabResultModal({ labTestId, testName }: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = await res.json();
      if (res.ok) {
        setUploadedUrl(json.data.url);
        setValue("reportFileUrl", json.data.url);
        toast.success("Report file uploaded!");
      } else {
        toast.error(json.error || "Upload failed");
      }
    } catch {
      toast.error("File upload error");
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/lab-tests/${labTestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, status: "completed" }),
      });
      if (res.ok) {
        toast.success("Lab report submitted! Doctor and patient notified.");
        setIsOpen(false);
        router.refresh();
      } else {
        toast.error("Failed to submit report");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-3 py-1.5 gradient-primary text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity"
      >
        Upload Result
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 space-y-4 relative border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-green-500" />
                Upload Results: {testName}
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Result Summary & Findings</label>
                <textarea
                  {...register("resultSummary")}
                  rows={4}
                  placeholder="Enter detailed laboratory findings and interpretation..."
                  className={`${inputClass} resize-none`}
                />
                {errors.resultSummary && <p className="text-red-500 text-xs mt-1">{errors.resultSummary.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Report PDF / Image (Optional)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileUpload}
                    className="text-xs text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-blue-900/30 dark:file:text-blue-400 hover:file:bg-blue-100"
                  />
                  {isUploading && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                </div>
                {uploadedUrl && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-mono">
                    ✓ File uploaded: {uploadedUrl}
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium text-sm hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || isUploading}
                  className="flex-1 py-2.5 gradient-primary text-white rounded-xl font-semibold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Result"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
