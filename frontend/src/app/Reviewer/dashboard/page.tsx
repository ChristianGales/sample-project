"use client";

import { useEffect, useState } from "react";
import DefaultLayout from "@/components/Reviewer/DefaultLayout";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

interface Article {
  article_id: number;
  title: string;
  author_name: string;
  status: "pending" | "approved" | "declined";
  uploads: { file_name: string; upload_path: string }[];
}

const sampleArticles: Article[] = [
  {
    article_id: 1,
    title: "Digital Library Services and Student Research Productivity",
    author_name: "Maria Santos",
    status: "pending",
    uploads: [{ file_name: "digital-library-services.pdf", upload_path: "#" }],
  },
  {
    article_id: 2,
    title: "Community-Based Disaster Preparedness in Northern Samar",
    author_name: "Juan Dela Cruz",
    status: "approved",
    uploads: [{ file_name: "disaster-preparedness.pdf", upload_path: "#" }],
  },
  {
    article_id: 3,
    title: "Instructional Material Development for Hybrid Learning",
    author_name: "Ana Reyes",
    status: "declined",
    uploads: [],
  },
  {
    article_id: 4,
    title: "Faculty Research Engagement and Publication Outcomes",
    author_name: "Carlo Mendoza",
    status: "pending",
    uploads: [{ file_name: "faculty-research-engagement.pdf", upload_path: "#" }],
  },
];

export default function ReviewArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<Article["status"]>("pending");

  useEffect(() => {
    setLoading(true);

    const timer = window.setTimeout(() => {
      setArticles(sampleArticles.filter((article) => article.status === selectedStatus));
      setLoading(false);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [selectedStatus]);

  const updateStatus = (articleId: number, newStatus: "approved" | "declined") => {
    setArticles((currentArticles) =>
      currentArticles.map((article) =>
        article.article_id === articleId ? { ...article, status: newStatus } : article,
      ),
    );
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Review Articles" />

      <div className="container mx-auto">
        <h2 className="mb-6 text-3xl font-bold text-gray-800">Articles</h2>

        <div className="mb-6 flex w-full flex-row items-center justify-between space-x-4">
          <div className="flex items-center space-x-2">
            <label className="font-medium text-gray-700">Filter:</label>
            <select
              className="rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as Article["status"])}
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Loading articles...</p>
        ) : articles.length === 0 ? (
          <p className="text-center text-gray-400">No articles found.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <div
                key={article.article_id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-md"
              >
                <div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-800">{article.title}</h3>
                  <p className="mb-1 text-sm text-gray-600">
                    <strong>Author:</strong> {article.author_name}
                  </p>
                  <p className="mb-2 text-sm text-gray-600">
                    <strong>Status:</strong>{" "}
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        article.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : article.status === "declined"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {article.status}
                    </span>
                  </p>

                  <div className="mt-2">
                    <p className="mb-1 text-sm font-medium text-gray-500">Uploads:</p>
                    {article.uploads.length > 0 ? (
                      <ul className="list-inside list-disc text-sm text-blue-600">
                        {article.uploads.map((upload) => (
                          <li key={upload.file_name}>
                            <a
                              href={upload.upload_path}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {upload.file_name}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-400">No PDF uploaded</p>
                    )}
                  </div>
                </div>

                {article.status === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button
                      className="rounded bg-green-600 px-3 py-1 text-white transition hover:bg-green-700"
                      onClick={() => updateStatus(article.article_id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      className="rounded bg-rose-600 px-3 py-1 text-white transition hover:bg-red-700"
                      onClick={() => updateStatus(article.article_id, "declined")}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DefaultLayout>
  );
}
