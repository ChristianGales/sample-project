"use client";

import AOS from "aos";
import "aos/dist/aos.css";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faPhone } from "@fortawesome/free-solid-svg-icons";
import { faFacebook, faInstagram } from "@fortawesome/free-brands-svg-icons";
import Image from "next/image";
import DefaultLayout from "@/components/Home/DefaultLayoutLogin";
import Breadcrumb from "@/components/Breadcrumbs/BreadcrumbLogin";
import { useRouter } from "next/navigation";
import { apiUsers } from "@/utils/api"; 
import { useAuth } from "@/utils/AuthContext"; 
import { motion } from "framer-motion";


interface Article {
  article_id: string;
  title: string;
  content: string;
  college_id: number;
  department_id: number;
  category_id: number;
  author_id: number;
  co_authors: string;
  adviser_id: string;
  adviser2_id: string;
  panelist1_id: string;
  panelist2_id: string;
  panelist3_id: string;
  panelist4_id: string;
  panelist5_id: string;
  panelist6_id: string;
  date_uploaded: string;
  status: string;
}




export default function UEPIndex() {
  const { token } = useAuth(); 
  const [articles, setArticles] = useState<Article[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const articlesPerPage = 10;
  const [nextId, setNextId] = useState<number | null>(null);
  const router = useRouter();
  const [showNewImage, setShowNewImage] = useState(false);



  useEffect(() => {
    
    AOS.init({ duration: 1000 });
    
    fetchArticles();
  
    const timer = setTimeout(() => {
      setShowNewImage(true);
    }, 5000);
  
    return () => {
      clearTimeout(timer);
     
    };
  }, []); 

  
  const fetchArticles = async (lastId: number | null = null): Promise<void> => {
    setLoading(true);
    setError(null);
  
    try {
      const queryString = lastId ? `?last_id=${lastId}` : "";
      const response = await fetch(`http://localhost:4000/api/articles${queryString}`);
  
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}: ${response.statusText}`);
      }
  
      const data = await response.json();
  
      if (!Array.isArray(data)) {
        throw new Error("API did not return an array of articles");
      }
  
      const approvedArticles = data.filter(
        (article: Article) => article.status === "approved"
      );
  
      setArticles(prev => lastId ? [...prev, ...approvedArticles] : approvedArticles);
      
      setNextId(null);
  
    } catch (err) {
      console.error("Fetch error:", err);
      setError(
        err instanceof Error 
          ? err.message 
          : "Failed to fetch articles. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };


  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiUsers(token).get(
        `http://localhost:4000/api/articles/search?keyword=${encodeURIComponent(searchQuery)}`
      );
      
      if (res.data && Array.isArray(res.data)) {
        const approvedArticles = res.data.filter(article => article.status === 'approved');
        setArticles(approvedArticles);
        setCurrentPage(1);
        
        if (approvedArticles.length === 0) {
          setError("No approved articles found matching your search.");
        }
      } else {
        setError("No articles found.");
      }
    } catch (err) {
      setError("❌ Search failed. Please try again.");
      console.error("Error fetching search results:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReadMore = (articleId: string) => {
    router.push(`/view-index/${articleId}`);
  };

  const paginatedArticles = articles.slice(
    (currentPage - 1) * articlesPerPage,
    currentPage * articlesPerPage
  );

  return (
    <DefaultLayout>
       <div className="flex flex-col items-center bg-gray-100 print:bg-white p-3 sm:p-5 -mb-12 -mt-12">
        <div className="w-full bg-white shadow-default rounded-sm">
          <div className="flex flex-col">
            <div className="grid grid-cols-1 w-full overflow-hidden">
              {/* Centered GIF */}
              <div className="flex justify-center mt-0 mb-6 pt-4">
                <img
                  src={showNewImage ? "/images/img/UEPKINTRO.gif" : "/images/img/UEPKARABAOINTRO.gif"}
                  alt="Research & Instruction GIF"
                  style={{
                    width: '100%',
                    maxWidth: '800px',
                    height: 'auto',
                    objectFit: 'contain',
                    borderRadius: '0.5rem',
                  }}
                  data-aos="fade-up"
                />
              </div>

              <Breadcrumb pageName="UEP Index" />

              {/* Background Overlay */}
              <div className="relative">
                <div
                  className="fixed inset-0 bg-cover bg-no-repeat opacity-20 z-[-1]"
                  style={{ backgroundImage: "url('/img/UEPKARABAOINTRO.gif')" }}
                />
              </div>

              <div className=" mx-auto px-6 py-10">
                {/* Header */}
                <div className="text-center" data-aos="fade-down">
                  <h1 className="text-3xl font-bold text-gray-800">Research & Instructional Materials</h1>
                  <p className="text-gray-600 mt-2">Explore our content and join our community.</p>
                </div>

                <hr className="my-4" data-aos="fade-left" />

                {/* Search Form */}
                <form
                  className="flex flex-col sm:flex-row gap-2 items-center justify-center mb-6"
                  data-aos="fade-up"
                  onSubmit={handleSearch}
                >
                  <input
                    type="text"
                    className="w-full sm:w-2/3 p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Search articles by title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-md transition"
                  >
                    Search <i className="fas fa-search ml-2" />
                  </button>
                </form>

                {/* Error Message */}
                {error && (
                  <p className="text-red-500 text-center" data-aos="fade-in">
                    {error}
                  </p>
                )}

                {/* Loading State */}
                {loading && (
                  <p className="text-gray-500 text-center" data-aos="fade-in">
                    Loading articles...
                  </p>
                )}

                {/* Articles List */}
                {!loading && articles.length === 0 ? (
                  <p className="text-center text-gray-500" data-aos="fade-in">
                    No articles available.
                  </p>
                ) : (
                  paginatedArticles.map((article, index) => (
                    <div
                      key={article.article_id}
                      className="bg-white shadow-md rounded-md p-6 mb-4"
                      data-aos="fade-up"
                      data-aos-delay={index * 100}
                    >
                      <h5 className="text-xl font-semibold text-gray-900">{article.title}</h5>
                      <p className="text-gray-700 mt-2">
                        {article.content.substring(0, 100)}...
                        <button
                          onClick={() => handleReadMore(article.article_id)}
                          className="text-blue-600 hover:underline ml-1"
                        >
                          Read More
                        </button>
                      </p>
                      <p className="text-gray-500 text-sm mt-2">
                        Uploaded on: {new Date(article.date_uploaded).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}

                {/* Pagination */}
                <div className="flex justify-center mt-6" data-aos="zoom-in">
                  <button
                    className={`px-4 py-2 rounded-md ${
                      currentPage === 1
                        ? "bg-gray-300 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>

                  <span className="px-4 py-2 text-gray-800">{currentPage}</span>

                  <button
                    className={`px-4 py-2 rounded-md ${
                      currentPage === Math.ceil(articles.length / articlesPerPage)
                        ? "bg-gray-300 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === Math.ceil(articles.length / articlesPerPage)}
                  >
                    Next
                  </button>
                </div>
              </div>

              {/* Footer */}
              <footer className="py-10 bg-gray-200 text-gray-800">
                <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-center md:text-left" data-aos="fade-up">
                  {/* Contact Info */}
                  <motion.div className="flex flex-col items-center md:items-start space-y-3" whileHover={{ scale: 1.05 }} data-aos="fade-right">
                    <h3 className="font-bold text-lg">Contact Us</h3>
                    <p>
                      <FontAwesomeIcon icon={faEnvelope} className="mr-2 text-blue-600" />
                      <a href="mailto:uepnsofficial@gmail.com" className="text-blue-600 hover:underline">
                        uepnsofficial@gmail.com
                      </a>
                    </p>
                    <p>
                      <FontAwesomeIcon icon={faPhone} className="mr-2 text-blue-600" />
                      +63 912 345 6789
                    </p>
                    <p>
                      <FontAwesomeIcon icon={faFacebook} className="mr-2 text-blue-600" />
                      <a href="https://www.facebook.com/UEPMainCampus" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        UEP Main - Campus
                      </a>
                    </p>
                  </motion.div>

                  {/* Quick Links */}
                  <motion.div className="flex flex-col items-center md:items-start space-y-2" whileHover={{ scale: 1.05 }} data-aos="fade-left">
                    <h3 className="font-bold text-lg">Quick Links</h3>
                    <ul className="space-y-1">
                      <li><a href="#" className="hover:underline">Home</a></li>
                      <li><a href="#" className="hover:underline">About</a></li>
                      <li><a href="#" className="hover:underline">Research</a></li>
                      <li><a href="#" className="hover:underline">Contact</a></li>
                    </ul>
                  </motion.div>

                  {/* Social Media */}
                  <motion.div className="flex flex-col items-center md:items-start space-y-3" whileHover={{ scale: 1.05 }} data-aos="fade-right">
                    <h3 className="font-bold text-lg">Get in Touch</h3>
                    <p>Follow us on social media:</p>
                    <motion.div className="flex space-x-4">
                      <a href="#" className="text-blue-600 text-2xl"><FontAwesomeIcon icon={faFacebook} /></a>
                      <a href="#" className="text-pink-500 text-2xl"><FontAwesomeIcon icon={faInstagram} /></a>
                    </motion.div>
                  </motion.div>

                  {/* Logo */}
                  <motion.div className="flex justify-center md:justify-end" whileHover={{ scale: 1.05 }} data-aos="zoom-in">
                    <Image src="/images/img/UEP.png" alt="UEP Logo" width={150} height={100} className="rounded-md" />
                  </motion.div>
                </div>

                {/* Copyright */}
                <motion.div className="text-center mt-8 text-sm" data-aos="fade-up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
                  &copy; IT Department. All Rights Reserved.
                </motion.div>
              </footer>
            </div>
          </div>
        </div>
    </div>
    </DefaultLayout>
  );
}
