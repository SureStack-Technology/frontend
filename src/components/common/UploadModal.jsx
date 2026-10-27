import React, { useState } from "react";
import { X, Upload, FileText, Loader } from "lucide-react";
import { uploadDocument } from "../../services/documentService";
import useAuthStore from "../../stores/useAuthStore";
import Modal from "./Modal";

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {

  const token = useAuthStore((state) => state.token);
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");

    if (!file || !title) {
      setError("Please provide a document title and select a file.");
      return;
    }

    setIsLoading(true);

    try {
      await uploadDocument({ file, title, token });

      onUploadSuccess(); // Trigger document list refresh in Documents.jsx
      onClose();
      setFile(null);
      setTitle("");
    } catch (err) {
      setError(err.message || "An unknown error occurred during upload.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} labelledBy="upload-title" className="max-w-lg">
      <div className="p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h3 id="upload-title" className="flex items-center text-2xl font-bold text-slate-900 dark:text-white">
            <FileText className="mr-2 h-6 w-6 text-cyan-700 dark:text-cyan-400" aria-hidden="true" /> Upload New Document
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="space-y-6">
          {/* Title Input */}
          <div>
            <label htmlFor="doc-title" className="mb-2 block font-semibold text-slate-900 dark:text-white">
              Document Title
            </label>
            <input
              id="doc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="field"
              placeholder="e.g., Q3 Risk Assessment Report"
              required
              disabled={isLoading}
            />
          </div>

          {/* File Input */}
          <div>
            <label htmlFor="file-upload" className="mb-2 block font-semibold text-slate-900 dark:text-white">
              Select File
            </label>
            <input
              id="file-upload"
              type="file"
              onChange={handleFileChange}
              className="field cursor-pointer file:mr-4 file:rounded-full file:border-0 file:bg-cyan-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-cyan-800 dark:file:bg-cyan-400 dark:file:text-slate-950 dark:hover:file:bg-cyan-300"
              required
              disabled={isLoading}
            />
          </div>

          {/* Display selected file */}
          {file && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Selected: {file.name} ({Math.round(file.size / 1024)} KB)
            </p>
          )}

          {/* Error Message */}
          {error && (
            <p role="alert" className="text-center text-sm font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={isLoading || !file || !title}
          >
            {isLoading ? (
              <>
                <Loader className="h-5 w-5 animate-spin" aria-hidden="true" /> Uploading...
              </>
            ) : (
              <>
                <Upload className="h-5 w-5" aria-hidden="true" /> Start Upload
              </>
            )}
          </button>
        </form>
      </div>
    </Modal>
  );
};

export default UploadModal;
