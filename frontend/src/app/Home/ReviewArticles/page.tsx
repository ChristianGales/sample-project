"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DefaultLayout from "@/components/Admin/DefaultLayout";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { apiUsers } from "@/utils/api";
import { useAuth } from "@/utils/AuthContext";

interface Upload {
  upload_id: number;
  article_id: number;
  file_name: string;
  upload_path: string;
  mime_type: string;
  date_uploaded: string;
}

interface Article {
  article_id: number;
  title: string;
  author_name: string;
  status: "pending" | "approved" | "declined";
  reason?: string;
}

export default function ReviewArticles() {
  const { token } = useAuth();
  const router = useRouter();
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<"pending" | "approved" | "declined" | "all">("pending");
  const [declineModal, setDeclineModal] = useState({
    open: false,
    articleId: null as number | null,
    reason: ""
  });
  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    fetchAllArticles();
    fetchUploads();
  }, [token]);

  useEffect(() => {
    if (selectedStatus === "all") {
      setFilteredArticles(allArticles);
    } else {
      setFilteredArticles(allArticles.filter(article => article.status === selectedStatus));
    }
  }, [selectedStatus, allArticles]);

  const fetchAllArticles = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiUsers(token).get(`/api/articles`);
      if (res.status === 403) {
        alert("Access denied. Superadmin access required.");
        window.location.href = "/login";
        return;
      }
      setAllArticles(res.data);
    } catch (err) {
      console.error("❌ Error fetching articles:", err);
      setError("Failed to fetch articles. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUploads = async () => {
    try {
      const res = await apiUsers(token).get(`/api/uploads`);
      if (res.data) {
        setUploads(res.data);
      } else {
        console.error("Unexpected response format for uploads");
      }
    } catch (err) {
      console.error("❌ Error fetching uploads:", err);
      setError("Failed to load document information. Please refresh the page.");
    }
  };

  const getUploadForArticle = (articleId: number) => {
    return uploads.find(upload => upload.article_id === articleId);
  };

  const updateStatus = async (articleId: number, newStatus: "approved" | "declined") => {
    if (newStatus === "approved") {
      if (!confirm("Are you sure you want to approve this article?")) return;
      await submitStatusUpdate(articleId, { status: "approved" });
    } else {
      setDeclineModal({
        open: true,
        articleId,
        reason: ""
      });
    }
  };

  const submitStatusUpdate = async (articleId: number, data: { status: string; reason?: string }) => {
    setProcessingId(articleId);
    try {
      // Update the article status
      const res = await apiUsers(token).put(`/api/articles/${articleId}/status`, data, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
  
      // Show success message
      alert(res.data.message);
  
      // Refresh the articles list
      await fetchAllArticles();
  
    } catch (err: any) {
      console.error("Error updating article status:", err);
      
      let errorMessage = "Failed to update article status";
      if (err.response) {
        // Handle structured error responses from backend
        if (err.response.data?.error) {
          errorMessage = err.response.data.error;
        }
        if (err.response.data?.details) {
          errorMessage += `\nDetails: ${err.response.data.details}`;
        }
      } else if (err.code === 'ERR_NETWORK') {
        errorMessage = "Network error - please check your connection";
      } else if (err.request) {
        errorMessage = "No response received from server";
      }
  
      alert(errorMessage);
    } finally {
      setProcessingId(null);
    }
  };

  const deleteArticle = async (articleId: number, articleUrl: string | undefined) => {
    try {
      if (!articleUrl) {
        setProcessingId(articleId);
        const res = await apiUsers(token).delete(`/api/articles/${articleId}`);
        if(res.status !== 200){
          throw new Error('Failed to delete article record.');
        }
        await fetchAllArticles();
        alert('Article successfully deleted.');
        setProcessingId(null);
        return; 
      }
      setProcessingId(articleId);

      const blobResponse = await fetch('/api/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ blobUrl: articleUrl }),
      });
  
      if (!blobResponse.ok) {
        const errorData = await blobResponse.json();
        throw new Error(errorData?.error || 'Failed to delete blob.');
      }
  
      // Then delete the article record
      const articleResponse = await apiUsers(token).delete(`/api/articles/${articleId}`);
      if(articleResponse.status !== 200){
        throw new Error('Failed to delete article record.');
      }
  
      console.log('Blob and article successfully deleted.');
      await fetchAllArticles();
      alert("Article Deleted");
      // Optionally refresh state or show toast
    } catch (error) {
      console.error('Deletion failed:', error);
      // Optionally show error to user
    }
    finally{
      setProcessingId(null);
    }
  };
  
  
  
  return (
    <DefaultLayout>
      <Breadcrumb pageName="Review Articles" />
      {declineModal.open && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-lg max-w-md w-full">
          <h3 className="text-lg font-bold mb-4">Decline Article</h3>
          <textarea
            className="w-full border p-2 mb-2 h-32"
            placeholder="Enter Reason"
            value={declineModal.reason}
            onChange={(e) => setDeclineModal(prev => ({ ...prev, reason: e.target.value }))}
          />
          {declineModal.reason.length > 0 && declineModal.reason.length < 0 && (
            <p className="text-red-500 text-sm mb-2">
              Enter Reason (currently {declineModal.reason.length})
            </p>
          )}
          <div className="flex justify-end space-x-2">
            <button
              className="px-4 py-2 bg-gray-300 rounded"
              onClick={() => setDeclineModal({ open: false, articleId: null, reason: "" })}
            >
              Cancel
            </button>
            <button
              className="px-4 py-2 bg-red-600 text-red rounded disabled:opacity-50"
              disabled={!declineModal.reason.trim() || declineModal.reason.length < 0}
              onClick={async () => {
                await submitStatusUpdate(declineModal.articleId!, {
                  status: "declined",
                  reason: declineModal.reason
                });
                setDeclineModal({ open: false, articleId: null, reason: "" });
              }}
            >
              Submit Decline
            </button>
          </div>
        </div>
      </div>
    )}


      <div className="container mt-5">
        <h2 className="text-2xl font-bold mb-4">Review Articles</h2>

        <div className="mb-4">
          <label className="font-semibold mr-2">Filter by Status:</label>
          <select
            className="border rounded px-3 py-1"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as "pending" | "approved" | "declined" | "all")}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="declined">Declined</option>
            <option value="all">All Articles</option>
          </select>
        </div>

        {error && <p className="text-red-500 text-center">{error}</p>}

        {loading && <p className="text-gray-500 text-center">Loading articles...</p>}

        {!loading && filteredArticles.length === 0 ? (
          <p className="text-center text-gray-500">No {selectedStatus === "all" ? "" : selectedStatus} articles found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="py-2 px-4 border">Title</th>
                  <th className="py-2 px-4 border">Author</th>
                  <th className="py-2 px-4 border">Status</th>
                  <th className="py-2 px-4 border">Document</th>
                  <th className="py-2 px-4 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredArticles.map((article) => {
                  const upload = getUploadForArticle(article.article_id);
                  return (
                    <tr key={article.article_id} className="hover:bg-gray-50">
                      <td className="py-2 px-4 border">{article.title}</td>
                      <td className="py-2 px-4 border">{article.author_name}</td>
                      <td className="py-2 px-4 border capitalize">
                        {article.status}
                        {article.status === "declined" && article.reason && (
                          <div className="text-xs text-gray-500 mt-1">Reason: {article.reason}</div>
                        )}
                      </td>
                      <td className="py-2 px-4 border">
                        {upload ? (
                          <div>
                            <a
                              href={upload.upload_path}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              View PDF: {upload.file_name}
                            </a>
                          </div>
                        ) : (
                          <span className="text-gray-400">No document uploaded</span>
                        )}
                      </td>
                      <td className="py-2 px-4 border align-middle">
                        <div className="flex flex-wrap gap-2 justify-center items-center">
                          {article.status === "pending" && (
                            <>
                              <button
                                disabled={processingId === article.article_id}
                                className={`bg-green-600 text-white px-4 py-1 text-sm rounded hover:bg-green-700 ${
                                  processingId === article.article_id ? 'opacity-50' : ''
                                }`}
                                onClick={() => updateStatus(article.article_id, "approved")}
                              >
                                {processingId === article.article_id ? 'Processing...' : 'Approve'}
                              </button>
                              <button
                                disabled={processingId === article.article_id}
                                className={`bg-rose-600 text-white px-4 py-1 text-sm rounded hover:bg-red-700 ${
                                  processingId === article.article_id ? 'opacity-50' : ''
                                }`}
                                onClick={() => updateStatus(article.article_id, "declined")}
                              >
                                {processingId === article.article_id ? 'Processing...' : 'Decline'}
                              </button>
                            </>
                          )}

                          {article.status === "approved" && (
                            <button
                              disabled={processingId === article.article_id}
                              className={`bg-rose-600 text-white px-4 py-1 text-sm rounded hover:bg-red-700 ${
                                processingId === article.article_id ? 'opacity-50' : ''
                              }`}
                              onClick={() => updateStatus(article.article_id, "declined")}
                            >
                              {processingId === article.article_id ? 'Processing...' : 'Decline'}
                            </button>
                          )}

                          {article.status === "declined" && (
                            <button
                              disabled={processingId === article.article_id}
                              className={`bg-slate-800 text-white px-4 py-1 text-sm rounded hover:bg-black ${
                                processingId === article.article_id ? 'opacity-50' : ''
                              }`}
                              onClick={() => deleteArticle(article.article_id, upload?.upload_path || '')}
                            >
                              {processingId === article.article_id ? 'Processing...' : 'Delete'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DefaultLayout>
  );
}