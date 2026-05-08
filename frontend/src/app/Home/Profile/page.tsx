"use client";

import { useEffect, useState } from "react";
import DefaultLayout from "@/components/Home/DefaultLayout";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { toast } from "@/utils/toast";
import { apiUsers } from "@/utils/api";
import { useAuth } from "@/utils/AuthContext";

interface Article {
  article_id: number;
  title: string;
  content: string;
  campus: string | null;
  college_id: number;
  department_id: number;
  category_id: number;
  author_id: number;
  co_authors: string;
  adviser_id: string;
  adviser2_id: string | null;
  panelist1_id: string | null;
  panelist2_id: string | null;
  panelist3_id: string | null;
  panelist4_id: string | null;
  panelist5_id: string | null;
  panelist6_id: string | null;
  date_uploaded: string;
  status: "pending" | "approved" | "declined";
  reason: string | null;
  first_name?: string;
  last_name?: string;
  id: string;
}

export default function Publications() {
  const { user, token } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(false);

  useEffect(() => {
      fetchArticles();
  }, []);

  const fetchArticles = async () => {
    setIsLoadingArticles(true);
    try {
      const res = await apiUsers(token).get(`/api/articles/author/${user}`);  
      setArticles(res.data);
    } catch (error) {
      console.error("Error fetching articles:", error);
    } finally {
      setIsLoadingArticles(false);
    }
  };

  const getPanelists = (article: Article) => {
    const panelists = [
      article.panelist1_id,
      article.panelist2_id,
      article.panelist3_id,
      article.panelist4_id,
      article.panelist5_id,
      article.panelist6_id,
    ].filter((panelist) => panelist !== null);

    return panelists.length > 0 ? panelists.join(", ") : "No panelists assigned";
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Publications" />

      <div className="container mt-5">
        <h1 className="text-2xl font-bold">Your Research Articles</h1>

        {isLoadingArticles ? (
          <p>Loading articles...</p>
        ) : articles.length === 0 ? (
          <p className="text-gray-500">No articles found.</p>
        ) : (
          <div className="space-y-6">
            {articles.map((article) => (
              <div key={article.article_id} className="border rounded-lg p-6 shadow-sm">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold">{article.title}</h3>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      article.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : article.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {article.status}
                  </span>
                </div>

                {article.status === "declined" && article.reason && (
                  <div className="mt-2 p-2 bg-red-50 border-l-4 border-red-400 rounded">
                    <p className="text-red-700 font-medium">Decline Reason:</p>
                    <p className="text-red-600">{article.reason}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="font-medium">Author:</p>
                    <p>{article.first_name} {article.last_name}</p>
                  </div>
                  {article.co_authors && (
                    <div>
                      <p className="font-medium">Co-Authors:</p>
                      <p>{article.co_authors}</p>
                    </div>
                  )}
                  <div>
                    <p className="font-medium">Adviser:</p>
                    <p>{article.adviser_id}</p>
                  </div>
                  {article.adviser2_id && (
                    <div>
                      <p className="font-medium">Co-Adviser:</p>
                      <p>{article.adviser2_id}</p>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <p className="font-medium">Panel Members:</p>
                    <p>{getPanelists(article)}</p>
                  </div>
                  <div>
                    <p className="font-medium">Date Submitted:</p>
                    <p>{new Date(article.date_uploaded).toLocaleDateString()}</p>
                  </div>
                </div>

                {article.status === "approved" && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-bold text-center text-blue-800 mb-2">Certificate of Approval</h4>
                    <p className="text-center">
                      This certifies that the research titled <strong>&quot;{article.title}&quot;</strong>
                      <br />
                      by {article.first_name} {article.last_name} has been approved by the review panel.
                    </p>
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