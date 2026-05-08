"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation"; 
import DefaultLayout from "@/components/Home/DefaultLayoutLogin";
import Breadcrumb from "@/components/Breadcrumbs/BreadcrumbLogin";

interface Article {
  article_id: string;
  title: string;
  content: string;
  author_name: string;
  co_authors: string;
  date_uploaded: string;
  first_name: string;
  last_name: string;
  adviser_id: string;
  adviser2_id: string;
  panelist1_id: string;
  panelist2_id: string;
  panelist3_id: string;
  panelist4_id: string | null;
  panelist5_id: string | null;
  panelist6_id: string | null;
}

interface Upload {
  upload_id: number;
  article_id: number;
  file_name: string;
  upload_path: string;
  mime_type: string;
  date_uploaded: string;
}

export default function ViewIndexPage() {
  const params = useParams();
  const articleId = params?.id as string;

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [upload, setUpload] = useState<Upload | null>(null);

  useEffect(() => {
    if (!articleId) {
      setError("❌ No article ID found.");
      return;
    }
    fetchArticle(articleId);
    fetchUpload(articleId);
  }, [articleId]);

  const fetchArticle = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/articles/${id}`);
      if (!res.ok) throw new Error("❌ Failed to fetch article.");

      const data = await res.json();
      setArticle(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching article:", err);
      setError("❌ Error fetching article.");
      setLoading(false);
    }
  };

  const fetchUpload = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/uploads/article/${id}`);
      if (!res.ok) {
        const errorData = await res.text(); 
        console.log("Error response data:", errorData);
        throw new Error(`❌ Failed to fetch upload: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      setUpload(data);
    } catch (err) {
      console.error("Error fetching upload:", err);
    }
  };

  const renderPanelists = () => {
    if (!article) return null;
    
    const panelists = [
      article.panelist1_id,
      article.panelist2_id,
      article.panelist3_id,
      article.panelist4_id,
      article.panelist5_id,
      article.panelist6_id
    ].filter(panelist => panelist !== null);

    if (panelists.length === 0) return <p>No panelists assigned</p>;

    return (
      <ul className="list-disc pl-5">
        {panelists.map((panelist, index) => (
          <li key={index}>{panelist}</li>
        ))}
      </ul>
    );
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="View Article" />

      <div className="container mt-5">
        {loading && <p className="text-gray-500 text-center">Loading article...</p>}
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {article && (
          <>
            <h1 className="text-2xl font-bold">{article.title}</h1>
            <p className="text-gray-600 text-sm">Uploaded on: {new Date(article.date_uploaded).toLocaleDateString()}</p>
            <hr className="my-4" />
            
            <h3 className="font-bold">Abstract</h3>
            <p style={{ textAlign: 'justify' }}>{article.content}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-bold mb-2">Authors</h3>
                <p><strong>Main Author:</strong> {article.first_name} {article.last_name}</p>
                {article.co_authors && (
                  <p><strong>Co-Authors:</strong> {article.co_authors}</p>
                )}
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-bold mb-2">Advisers</h3>
                <p><strong>Primary Adviser:</strong> {article.adviser_id}</p>
                {article.adviser2_id && (
                  <p><strong>Co-Adviser:</strong> {article.adviser2_id}</p>
                )}
              </div>

              <div className="bg-gray-50 p-4 rounded-lg md:col-span-2">
                <h3 className="font-bold mb-2">Panel Members</h3>
                {renderPanelists()}
              </div>
            </div>
      
            {upload && (
              <div className="mt-6">
                <a
                  href={upload.upload_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  View PDF: {upload.file_name}
                </a>
              </div>
            )}

            <div className="mt-6">
              <a 
                href="/" 
                className="inline-block bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
              >
                🔙 Back to Articles
              </a>
            </div>
          </>
        )}
      </div>
    </DefaultLayout>
  );
}
