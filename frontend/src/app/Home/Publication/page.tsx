"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from 'next/navigation';
import DefaultLayout from "@/components/Home/DefaultLayout";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { toast } from "@/utils/toast";
import { apiUsers } from "@/utils/api";
import { useAuth } from "@/utils/AuthContext";
import { type PutBlobResult } from '@vercel/blob';
import { upload } from '@vercel/blob/client';
import LoadingButton
from "@/components/loadingbutton";

interface DropdownItem {
  id: number;
  name: string;
}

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
  const [focusedPanelIndex, setFocusedPanelIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const {user, token } = useAuth();
  const [blob, setBlob] = useState<PutBlobResult | null>(null);
  const [colleges, setColleges] = useState<DropdownItem[]>([]);
  const [departments, setDepartments] = useState<DropdownItem[]>([]);
  const [categories, setCategories] = useState([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const router = useRouter();
  const [isLoadingArticles, setIsLoadingArticles] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [filesToDelete, setFilesToDelete] = useState<string[]>([]);
  const [currentFiles, setCurrentFiles] = useState<any[]>([]);
  const [panelCount, setPanelCount] = useState(1);
  const dropdownRef = useRef<HTMLUListElement | null>(null);  // HTMLUListElement for the dropdown
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    college_id: "",
    department_id: "",
    category_id: "",
    co_authors: "",
    adviser_id: "",
    adviser2_id: "",
    panelists: Array(6).fill(""),
    files: null as FileList | null,
  });

  useEffect(() => {
    fetchColleges();
    fetchCategories();
    // fetchFaculty();
    fetchArticles();
  }, [user]);

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const res = await apiUsers(token).get(`/api/users/role/employee`);
        setFaculty(res.data); // Assuming the response is an array of faculty
      } catch (error) {
        console.error('Error fetching faculty data:', error);
      }
    };
  
    fetchFaculty();
  }, []);

  const addPanel = () => {
    if (panelCount < 6) {
      setPanelCount(panelCount + 1);
    }
  };

  const removePanel = (index: number) => {
    const updatedPanelists = [...formData.panelists];
    updatedPanelists.splice(index, 1);
    setFormData({ ...formData, panelists: updatedPanelists });
    setPanelCount(panelCount - 1);
  };
  const handleSelection = (index: number, facultyMember: any) => {
    handlePanelistChange(index, `${facultyMember.first_name} ${facultyMember.last_name}`);
    setFocusedPanelIndex(null);
  };
  const getAvailableFaculty = (index: number) => {
    const selectedPanelists = formData.panelists.filter((panelist) => panelist !== "");
    return faculty.filter((f: any) => {
      const facultyName = `${f.first_name} ${f.last_name}`;
      return (
        facultyName.toLowerCase().includes(formData.panelists[index]?.toLowerCase()) &&
        !selectedPanelists.includes(facultyName)  // Filter out selected panelists
      );
    });
  };
  
  const fetchColleges = async () => {
    try {
      const res = await apiUsers(token).get("api/colleges");
      setColleges(res.data);
    } catch (error) {
      console.error("Error fetching colleges:", error);
    }
  };
  
  useEffect(() => {
    // Click event listener to close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) && 
        inputRef.current && 
        !inputRef.current.contains(event.target as Node)
      ) {
        setFocusedPanelIndex(null); // Close the dropdown if clicked outside
      }
    };

    // Adding the event listener
    document.addEventListener('mousedown', handleClickOutside);

    // Cleanup event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await apiUsers(token).get("api/categories");
      setCategories(res.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  // const fetchFaculty = async () => {
  //   try {
  //     const res = await apiUsers(token).get("api/users/role/employee");
  //     setFaculty(res.data);
  //   } catch (error) {
  //     console.error("Error fetching faculty:", error);
  //   }
  // };

  const fetchDepartments = async (collegeId: string) => {
    try {
      const res = await apiUsers(token).get(`api/departments/collegeid/${collegeId}`);
      console.log(res);
      setDepartments(res.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const fetchArticles = async () => {
     setIsLoadingArticles(true);
    try {
      const res = await apiUsers(token).get(`/api/articles/author/${user}`);
      setArticles(res.data);
    } catch (error) {
      console.error('Error fetching articles:', error);
      toast("No articles found for this account.", "", "error");
    } finally {
      setIsLoadingArticles(false);
    }
  };


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, files: e.target.files });
  };

  const handlePanelistChange = (index: number, value: string) => {
    const updatedPanelists = [...formData.panelists];
    updatedPanelists[index] = value;
    setFormData({ ...formData, panelists: updatedPanelists });
  };

  const handleCollegeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const collegeId = e.target.value;
    setFormData({ ...formData, college_id: collegeId, department_id: "" });
    fetchDepartments(collegeId);
  };

  const transformPayload = (formData: Record<string, any>, authorId: string) => {
    const payload: Record<string, any> = {};
  
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== "files" && value !== null) {
        payload[key] = value;
      }
    });
  
    const panelists = formData.panelists || [];
  
    return {
      title: payload.title,
      content: payload.content,
      campus: null,
      college_id: Number(payload.college_id),
      department_id: Number(payload.department_id),
      category_id: Number(payload.category_id),
      author_id: authorId,
      co_authors: payload.co_authors,
      adviser_id: payload.adviser_id,
      adviser2_id: payload.adviser2_id,
      panelist1_id: panelists[0] || null,
      panelist2_id: panelists[1] || null,
      panelist3_id: panelists[2] || null,
      panelist4_id: panelists[3] || null,
      panelist5_id: panelists[4] || null,
      panelist6_id: panelists[5] || null,
      date_uploaded: new Date().toISOString().slice(0, 19).replace('T', ' '),
      status: "pending",
      reason: null
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    setLoading(true);
    let articleid;
    e.preventDefault();
    const payload: Record<string, any> = {};

    Object.entries(formData).forEach(([key, value]) => {
      if (key !== "files" && value !== null) {
        payload[key] = Array.isArray(value) ? value : value;
      }
    });

    const mapped = transformPayload(payload, `${user}`);

    try {
      const response = await apiUsers(token).post("api/articles", mapped);
       
      if(response.status >= 301){
        throw new Error(`Error: Received unexpected status code ${response.status}`);
      }
      articleid = response.data.article_id;
      fetchArticles();
    } catch (error) {
      if (error instanceof Error) {
        console.error("❌ Error uploading article:", error.message);
      } else {

        console.error("❌ Error uploading article:", error);
      }
      toast("Failed to upload article.", "", "warning");
      setLoading(false);
    }

    if (!formData.files || formData.files.length === 0) {
      console.error("No files selected!");
      setLoading(false);
      return;
    }
  
    for (let i = 0; i < formData.files.length; i++) {
      const file = formData.files[i];
      
      console.log(`Uploading file: ${file.name}`);
      const folderName = 'uepresearchindex/';
      const newBlob = await upload(`${folderName}${file.name}`, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
      });
      setBlob(newBlob);
      console.log(newBlob.url);
      console.log(newBlob);
      const response = await apiUsers(token).post("api/uploads", 
       JSON.stringify({
          article_id: articleid,
          file_name: file.name,
          upload_path: newBlob.url,
          mime_type: newBlob.contentType,
          date_uploaded: new Date().toISOString().slice(0, 19).replace('T', ' ')
        }));
     }
     toast("Article Created", "", "success");
     setLoading(false);
  };


  const handleEditClick = (article: Article) => {
    setEditingArticle(article);
    setIsEditModalOpen(true);
  };

  
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
  
    setLoading(true);
  
    try {
      const response = await apiUsers(token).put(
        `/api/articles/${editingArticle.article_id}`,
        {
          title: formData.title,
          content: formData.content,
          college_id: Number(formData.college_id),
          department_id: Number(formData.department_id),
          category_id: Number(formData.category_id),
          co_authors: formData.co_authors,
          adviser_id: formData.adviser_id,
          adviser2_id: formData.adviser2_id,
          panelist1_id: formData.panelists[0] || null,
          panelist2_id: formData.panelists[1] || null,
          panelist3_id: formData.panelists[2] || null,
          panelist4_id: formData.panelists[3] || null,
          panelist5_id: formData.panelists[4] || null,
          panelist6_id: formData.panelists[5] || null,
          status: "pending"
        }
      );
  
      
      if (formData.files && formData.files.length > 0) {
        for (let i = 0; i < formData.files.length; i++) {
          const file = formData.files[i];
          console.log(`Uploading file: ${file.name}`);
          
          const folderName = 'uepresearchindex/';
          const newBlob = await upload(
            `${folderName}${editingArticle.article_id}/${file.name}`,
            file,
            {
              access: 'public',
              handleUploadUrl: '/api/upload',
            }
          );
  
          console.log('Blob created:', newBlob);
          
          await apiUsers(token).post("api/uploads", 
            JSON.stringify({
              article_id: editingArticle.article_id,
              file_name: file.name,
              upload_path: newBlob.url,
              mime_type: newBlob.contentType,
              date_uploaded: new Date().toISOString().slice(0, 19).replace('T', ' ')
            })
          );
        }
      }
  
      toast("Article updated successfully!", "", "success");
      fetchArticles(); // Refresh the list
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating article:", error);
      toast("Failed to update article", "", "error");
    } finally {
      setLoading(false);
      setFilesToDelete([]);
    }
  };
  
  return (
    <DefaultLayout>
      <Breadcrumb pageName="Publications" />

      <div className="container mt-5">
  <h1 className="text-center font-bold text-3xl mb-6">📚 Publications</h1>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
    {/* ✅ Add Article Form */}
    <div className="bg-white p-6 border rounded-lg shadow-lg">
      <h3 className="text-xl font-semibold mb-4">📝 Add Article</h3>
      <form onSubmit={handleSubmit} className="space-y-4">

        <div className="form-group">
          <label className="block font-semibold text-gray-700">Title:</label>
          <input 
            type="text" 
            name="title" 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            required 
            onChange={handleInputChange} 
          />
        </div>

        <div className="form-group">
          <label className="block font-semibold text-gray-700">Abstract:</label>
          <textarea 
            name="content" 
            rows={4} 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            required 
            onChange={handleInputChange}
          ></textarea>
        </div>

        <div className="form-group">
          <label className="block font-semibold text-gray-700">Categories:</label>
          <select 
            name="category_id" 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            required 
            onChange={handleInputChange}
          >
            <option value="">-- Select a Category --</option>
            {categories.map((category: any) => (
              <option key={category.category_id} value={category.category_id}>
                {category.category_name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="block font-semibold text-gray-700">Campus:</label>
          <select
            name="co_authors" 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            required
            onChange={handleInputChange} 
            >
            <option value="UEP-Main">UEP-Main</option>
            <option value="UEP-Catubig">UEP-Catubig</option>
            <option value="UEP-Laoang">UEP-Laoang</option>
        </select>
        </div>

        <div className="form-group">
          <label className="block font-semibold text-gray-700">College:</label>
          <select 
            name="college_id" 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            required 
            onChange={handleCollegeChange}
          >
            <option value="">-- Select a College --</option>
            {colleges.map((c: any) => (
              <option key={c.college_id} value={c.college_id}>
                {c.college_name.replace(/_/g, ' ')}  {/* Replacing underscores with spaces */}
              </option>
            ))}
          </select>
        </div>



        <div className="form-group">
          <label className="block font-semibold text-gray-700">Department:</label>
          <select 
            name="department_id" 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            required 
            onChange={handleInputChange} 
            disabled={departments.length === 0} 
          >
            <option value="">-- Select a Department --</option>
            {departments.length === 0 ? (
              <option value="" disabled>No departments available</option>
            ) : (
              departments.map((d: any) => (
                <option key={d.department_id} value={d.department_id}>
                  {d.department_name}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label className="block font-semibold text-gray-700">Adviser:</label>
          <input
            type="text"
            name="adviser_id"
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
            required
            onChange={handleInputChange}
            placeholder="Enter adviser name (First Name MI. Last Name)"
          />
        </div>

        <div className="form-group">
          <label className="block font-semibold text-gray-700">Co-Adviser:</label>
          <input
            type="text"
            name="adviser2_id"
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
            required
            onChange={handleInputChange}
            placeholder="Enter adviser name (First Name MI. Last Name)"
          />
        </div>


        <div className="form-group">
          <label className="block font-semibold text-gray-700">Co-Authors:</label>
          <input 
            type="text" 
            name="co_authors" 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            placeholder="Enter names separated by comma" 
            onChange={handleInputChange} 
          />
        </div>

        <div>
      {[...Array(panelCount)].map((_, i) => (
        <div key={`panelist-${i}`} className="form-group mb-4">
          <label className="block font-semibold text-gray-700 mb-2">Panelist {i + 1}:</label>
          <div className="relative">
            <input
              ref={inputRef} // Attach ref to the input field
              type="text"
              className="w-full p-4 pl-12 pr-16 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 transition duration-300 ease-in-out hover:border-blue-400"
              onChange={(e) => handlePanelistChange(i, e.target.value)}
              value={formData.panelists[i] || ""}
              placeholder="Search Panelist (First Name MI. Last Name)"
              onFocus={() => setFocusedPanelIndex(i)} // Mark input as clicked
            />
            {i > 0 && (
              <div
                onClick={() => removePanel(i)}
                className="cursor-pointer text-red-500 hover:text-red-700 font-bold absolute top-1/2 right-3 transform -translate-y-1/2 text-lg"
              >
                ✖
              </div>
            )}

            {/* Dropdown list for suggestions */}
            {focusedPanelIndex === i && (
              <ul
                ref={dropdownRef} // Attach ref to the dropdown
                className="absolute left-0 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto z-10"
              >
                {getAvailableFaculty(i).map((f: any) => (
                  <li
                    key={f.id}
                    className="p-2 cursor-pointer hover:bg-blue-100"
                    onClick={() => handleSelection(i, f)} // Close dropdown on selection
                  >
                    {f.first_name} {f.last_name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}

      {panelCount < 6 && (
        <div
          onClick={addPanel}
          className="text-blue-500 hover:text-blue-700 font-semibold cursor-pointer"
        >
          + Add Panelist
        </div>
      )}
    </div>







        <div className="form-group">
          <label className="block font-semibold text-gray-700">Upload Files:</label>
          <input 
            type="file" 
            multiple 
            className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
            onChange={handleFileChange} 
          />
        </div>

        <LoadingButton loading={loading} type="submit" className="w-full py-3 mt-4 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 focus:outline-none">
          Submit Article
        </LoadingButton>
      </form>
    </div>

        {/* ✅ Article Archive */}
      <div className="col-md-6">
        <h3 className="text-xl font-semibold mb-4">📄 Article Archive</h3>
        {articles.length === 0 ? (
          <p className="text-gray-500">No articles found.</p>
        ) : (
          <div className="space-y-4">
            {articles.map((article) => (
              <div 
                key={article.article_id} 
                className="bg-white p-4 border rounded-lg shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-semibold text-lg">{article.title}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    article.status === 'approved' ? 'bg-green-100 text-green-800' :
                    article.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {article.status}
                  </span>
                </div>

                 {/* Added declined reason display */}
                  {article.status === 'declined' && article.reason && (
                    <div className="mt-2 p-2 bg-red-50 border-l-4 border-red-400 rounded">
                      <p className="text-red-700 font-medium">Decline Reason:</p>
                      <p className="text-red-600">{article.reason}</p>
                    </div>
                  )}
                
                <p className="text-gray-600 mt-2 mb-3">
                  {article.content.substring(0, 150)}...
                </p>
                
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Uploaded: {new Date(article.date_uploaded).toLocaleDateString()}</span>
                  <span>Adviser: {article.adviser_id}</span>
                </div>
                
                <div className="mt-3 flex space-x-2">
                  {article.status === 'pending' && (
                    <button 
                      onClick={() => {
                        handleEditClick(article);
                      
                        setFormData({
                          title: article.title,
                          content: article.content,
                          college_id: article.college_id.toString(),
                          department_id: article.department_id.toString(),
                          category_id: article.category_id.toString(),
                          co_authors: article.co_authors,
                          adviser_id: article.adviser_id,
                          adviser2_id: article.adviser2_id || "",
                          panelists: [
                            article.panelist1_id || "",
                            article.panelist2_id || "",
                            article.panelist3_id || "",
                            article.panelist4_id || "",
                            article.panelist5_id || "",
                            article.panelist6_id || "",
                          ],
                          files: null,
                        });
                      }}
                      className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
      </div>

        {/* Edit Article Modal */}
    {isEditModalOpen && editingArticle && (
       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1000]">
         <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">Edit Article</h3>
            <button 
              onClick={() => setIsEditModalOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleEditSubmit} className="space-y-4">
            {/* Title Field */}
            <div className="form-group">
              <label className="block font-semibold text-gray-700">Title:</label>
              <input 
                type="text" 
                name="title" 
                value={formData.title}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
                required 
              />
            </div>

            {/* Content Field */}
            <div className="form-group">
              <label className="block font-semibold text-gray-700">Abstract:</label>
              <textarea 
                name="content" 
                value={formData.content}
                onChange={handleInputChange}
                rows={4} 
                className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
                required 
              />
            </div>


            <div className="form-group">
              <label className="block font-semibold text-gray-700">Adviser:</label>
              <input 
                type="text" 
                name="adviser_id" 
                value={formData.adviser_id}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
                placeholder="Enter Adviser Full Name (First Name MI. Last Name" 
              />
            </div>

            <div className="form-group">
              <label className="block font-semibold text-gray-700">Co-Adviser:</label>
              <input 
                type="text" 
                name="adviser2_id" 
                value={formData.adviser2_id}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
                placeholder="Enter Adviser Full Name (First Name MI. Last Name" 
              />
            </div>

            <div className="form-group">
              <label className="block font-semibold text-gray-700">Co-Authors:</label>
              <input 
                type="text" 
                name="co_authors" 
                value={formData.co_authors}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500" 
                placeholder="Enter names separated by comma" 
              />
            </div>

            {[...Array(6)].map((_, i) => (
              <div key={`panelist-${i}`} className="form-group">
                <label className="block font-semibold text-gray-700">Panelist {i + 1}:</label>
                <input
                  value={formData.panelists[i] || ''}
                  onChange={(e) => handlePanelistChange(i, e.target.value)}
                  className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter Panel name"
                />
              </div>
            ))}

            <div className="mt-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Add New Files
              </label>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100"
              />
              <p className="mt-1 text-xs text-gray-500">
                PDF, DOCX, or PPTX files (Max 10MB each)
              </p>
            </div>

             
            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <LoadingButton 
                loading={loading}
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Update Article
              </LoadingButton>
            </div>
          </form>
        </div>
      </div>
    )}



    </DefaultLayout>
  );
}
