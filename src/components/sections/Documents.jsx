import React, { useState, useEffect, useCallback } from 'react';
import useAuthStore from '../../stores/useAuthStore';
import { fetchDocuments } from '../../services/documentService';
import { FileText, Download, AlertTriangle, Loader, Upload } from 'lucide-react';
import UploadModal from '../common/UploadModal';

const Documents = () => {

  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isSystemUser = user?.role === 'system';

  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Call the service to fetch the array of documents
      const docs = await fetchDocuments(token);
      setDocuments(Array.isArray(docs) ? docs : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // A function to call to refresh the list after a successful upload
  const handleSuccessfulUpload = () => {
      // Re-fetch the document list to display the newly uploaded file
      loadDocuments();
  }

  // Helper Component for a single document card
  const DocumentCard = ({ doc }) => (
    <div className="panel flex flex-col justify-between gap-4 p-6 transition-colors hover:border-cyan-500/60 sm:flex-row sm:items-center dark:hover:border-cyan-400/60">
        <div>
            <h3 className="mb-1 flex items-center text-lg font-semibold text-slate-900 sm:text-xl dark:text-white">
                <FileText className="mr-3 h-5 w-5 shrink-0 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                {doc.title || `Document #${doc.id}`}
            </h3>
            <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">{doc.description || 'Secure documentation for authenticated users.'}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
                Size: <span className="font-medium">{doc.size || 'N/A'}</span> |
                Type: <span className="font-medium">{doc.type || 'File'}</span>
            </p>
        </div>

        {doc.url ? (
            <a href={doc.url}
               target="_blank"
               rel="noopener noreferrer"
               className="btn-primary shrink-0 px-4 py-2 text-sm">
                <Download className="h-4 w-4" aria-hidden="true" /> Download
            </a>
        ) : (
            <span className="text-sm text-yellow-700 dark:text-yellow-500">Link Unavailable</span>
        )}
    </div>
  );

  return (
    <>
    <div className="min-h-screen pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h1 className="flex items-center text-3xl font-bold text-cyan-700 sm:text-4xl dark:text-cyan-400">
            <FileText className="mr-3 h-8 w-8" aria-hidden="true" /> Document Library
          </h1>

          {isSystemUser && (
          <button type="button" onClick={() => setIsUploadModalOpen(true)}
                  className="btn-primary">
              <Upload className="h-5 w-5" aria-hidden="true" /> Upload New
          </button>
          )}
        </div>

        <p className="mb-8 text-lg text-slate-600 sm:text-xl dark:text-slate-300">
          Here are all the privileged documents available to your account.
        </p>

        <div aria-live="polite">
          {isLoading && (
            <div className="flex items-center text-cyan-700 dark:text-cyan-400">
              <Loader className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" /> Loading documents...
            </div>
          )}

          {error && (
              <div className="flex items-center rounded-lg border border-red-600/60 bg-red-500/15 p-4 text-red-800 dark:border-red-700 dark:text-red-400">
                <AlertTriangle className="mr-3 h-5 w-5 shrink-0" aria-hidden="true" />
                Error fetching documents: {error}
              </div>
          )}

          {!isLoading && documents.length === 0 && !error && (
              <div className="rounded-lg border border-yellow-600/60 bg-yellow-500/15 p-4 text-yellow-800 dark:border-yellow-700 dark:text-yellow-400">
                  No documents are currently available for your user account.
              </div>
          )}
        </div>

        {/* Document List: Iterate over the array and render a card for each */}
        {!isLoading && documents.length > 0 && (
            <div className="space-y-4">
                {documents.map((doc, index) => (
                    <DocumentCard key={doc.id || doc.title || index} doc={doc} />
                ))}
            </div>
        )}

      </div>
    </div>

    {/* Upload Modal (Only renders if opened) */}
    <UploadModal isOpen={isUploadModalOpen}
      onClose={() => setIsUploadModalOpen(false)}
      onUploadSuccess={handleSuccessfulUpload}/>
    </>
  );
};

export default Documents;
