"use client";

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import DefaultLayout from "@/components/Home/DefaultLayout";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { toast } from "@/utils/toast";
import { apiUsers } from "@/utils/api";
import { useAuth } from "@/utils/AuthContext";
import { type PutBlobResult } from '@vercel/blob';
import { upload } from '@vercel/blob/client';
import LoadingButton from "@/components/loadingbutton";

interface DropdownItem {
  id: number;
  name: string;
  college_id?: number; 
  college_name?: string; 
  department_id?: number; 
  department_name?: string; 
  category_id?: number; 
  category_name?: string; 
  campus: string;
}

interface InstructionalMaterial {
  material_id: number;
  title: string;
  description: string | null;
  campus: string | null;
  college_id: number;
  department_id: number;
  category_id: number;
  author_id: number;
  co_authors: string | null;
  file_name: string | null;
  file_path: string | null;
  mime_type: string | null;
  date_uploaded: string;
  status: "pending" | "approved" | "declined";
  first_name?: string;
  last_name?: string;
  id: string;
}

export default function InstructionalMaterialsPage() {
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();
  const [blob, setBlob] = useState<PutBlobResult | null>(null);
  const [colleges, setColleges] = useState<DropdownItem[]>([]);
  const [departments, setDepartments] = useState<DropdownItem[]>([]);
  const [categories, setCategories] = useState<DropdownItem[]>([]);
  const [instructionalMaterials, setInstructionalMaterials] = useState<InstructionalMaterial[]>([]);
  const router = useRouter();
  const [isLoadingMaterials, setIsLoadingMaterials] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<InstructionalMaterial | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    college_id: "",
    department_id: "",
    category_id: "",
    co_authors: "",
    campus: "",
    files: null as FileList | null,
  });

  useEffect(() => {
    fetchColleges();
    fetchCategories();
    fetchInstructionalMaterials();
  }, [user]);

  const fetchColleges = async () => {
    try {
      const res = await apiUsers(token).get("api/colleges");
      setColleges(res.data);
    } catch (error) {
      console.error("Error fetching colleges:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await apiUsers(token).get("api/categories");
      setCategories(res.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchDepartments = async (collegeId: string) => {
    try {
      const res = await apiUsers(token).get(`api/departments/collegeid/${collegeId}`);
      setDepartments(res.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const fetchInstructionalMaterials = async () => {
    setIsLoadingMaterials(true);
    try {
      const res = await apiUsers(token).get(`/api/instructional_materials/author/${user}`);
      setInstructionalMaterials(res.data);
    } catch (error) {
      console.error('Error fetching instructional materials:', error);
      toast("No instructional materials found for this account.", "", "error");
    } finally {
      setIsLoadingMaterials(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, files: e.target.files });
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

    return {
      title: payload.title,
      description: payload.description,
      campus: null,
      college_id: Number(payload.college_id),
      department_id: Number(payload.department_id),
      category_id: Number(payload.category_id),
      author_id: authorId,
      co_authors: payload.co_authors || null,
      date_uploaded: new Date().toISOString().slice(0, 19).replace('T', ' '),
      status: "pending",
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    setLoading(true);
    let materialId;
    e.preventDefault();
    const payload = transformPayload(formData, `${user}`);

    try {
      const response = await apiUsers(token).post("api/instructional_materials", payload);

      if (response.status >= 300) {
        throw new Error(`Error: Received unexpected status code ${response.status}`);
      }
      materialId = response.data.material_id;
      fetchInstructionalMaterials();
    } catch (error) {
      console.error("❌ Error creating instructional material:", error);
      toast("Failed to create instructional material.", "", "warning");
      setLoading(false);
      return;
    }

    if (formData.files && formData.files.length > 0) {
      for (let i = 0; i < formData.files.length; i++) {
        const file = formData.files[i];
        const folderName = 'uepresearchindex/instructional_materials/';
        try {
          const newBlob = await upload(`<span class="math-inline">\{folderName\}</span>{file.name}`, file, {
            access: 'public',
            handleUploadUrl: '/api/upload',
          });
          setBlob(newBlob);
          await apiUsers(token).post("api/uploads",
            JSON.stringify({
              article_id: materialId, 
              file_name: file.name,
              upload_path: newBlob.url,
              mime_type: newBlob.contentType,
              date_uploaded: new Date().toISOString().slice(0, 19).replace('T', ' ')
            }));
        } catch (uploadError) {
          console.error("❌ Error uploading file:", uploadError);
          toast("Failed to upload one or more files.", "", "warning");
          setLoading(false);
          return;
        }
      }
    }

    toast("Instructional Material Created", "", "success");
    setLoading(false);
    setFormData({
      title: "",
      description: "",
      college_id: "",
      department_id: "",
      category_id: "",
      co_authors: "",
      campus: "",
      files: null,
    });
  };

  const handleEditClick = (material: InstructionalMaterial) => {
    setEditingMaterial(material);
    setIsEditModalOpen(true);
    setFormData({
      title: material.title,
      description: material.description || "",
      college_id: material.college_id.toString(),
      department_id: material.department_id.toString(),
      category_id: material.category_id.toString(),
      co_authors: material.co_authors || "",
      campus: material.campus || "",
      files: null,
    });
    fetchDepartments(material.college_id.toString());
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMaterial) return;

    setLoading(true);

    try {
      const response = await apiUsers(token).put(
        `/api/instructional_materials/${editingMaterial.material_id}`,
        {
          title: formData.title,
          description: formData.description,
          college_id: Number(formData.college_id),
          department_id: Number(formData.department_id),
          category_id: Number(formData.category_id),
          co_authors: formData.co_authors || null,
          status: "pending",
        }
      );

      if (response.status >= 300) {
        throw new Error(`Error updating instructional material: ${response.status}`);
      }

      if (formData.files && formData.files.length > 0) {
        const folderName = 'uepresearchindex/instructional_materials/';
        for (let i = 0; i < formData.files.length; i++) {
          const file = formData.files[i];
          try {
            const newBlob = await upload(
              `<span class="math-inline">\{folderName\}</span>{editingMaterial.material_id}/${file.name}`,
              file,
              {
                access: 'public',
                handleUploadUrl: '/api/upload',
              }
            );
            await apiUsers(token).post("api/uploads",
              JSON.stringify({
                article_id: editingMaterial.material_id, // Reusing article_id
                file_name: file.name,
                upload_path: newBlob.url,
                mime_type: newBlob.contentType,
                date_uploaded: new Date().toISOString().slice(0, 19).replace('T', ' ')
              })
            );
          } catch (uploadError) {
            console.error("❌ Error uploading new file:", uploadError);
            toast("Failed to upload one or more new files.", "", "warning");
            setLoading(false);
            return;
          }
        }
      }

      toast("Instructional Material updated successfully!", "", "success");
      fetchInstructionalMaterials();
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating instructional material:", error);
      toast("Failed to update instructional material", "", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Instructional Materials" />

      <div className="container mt-5">
        <h1 className="text-center font-bold text-3xl mb-6">📚 Instructional Materials</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* ✅ Add Instructional Material Form */}
          <div className="bg-white p-6 border rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-4">📝 Add Material</h3>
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
                <label className="block font-semibold text-gray-700">Description:</label>
                <textarea
                  name="description"
                  rows={4}
                  className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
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
                  {categories.map((category) => (
                    <option key={category.category_id} value={category.category_id}>
                      {category.category_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="block font-semibold text-gray-700">Campus:</label>
                <select
                  name="campus"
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
                  {colleges.map((c) => (
                    <option key={c.college_id} value={c.college_id}>
                    {c.college_name?.replace(/_/g, ' ')}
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
                    departments.map((d) => (
                      <option key={d.department_id} value={d.department_id}>
                        {d.department_name}
                      </option>
                    ))
                  )}
                </select>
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
                Submit Material
              </LoadingButton>
            </form>
          </div>

          {/* ✅ Instructional Material Archive */}
          <div className="col-md-6">
            <h3 className="text-xl font-semibold mb-4">📄 Material Archive</h3>
            {instructionalMaterials.length === 0 ? (
              <p className="text-gray-500">No instructional materials found.</p>
            ) : (
              <div className="space-y-4">
                {instructionalMaterials.map((material) => (
                  <div
                    key={material.material_id}
                    className="bg-white p-4 border rounded-lg shadow-md hover:shadow-lg transition-shadow"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-lg">{material.title}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        material.status === 'approved' ? 'bg-green-100 text-green-800' :
                        material.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'}`}>
                        {material.status}
                      </span>
                    </div>

                    {material.status === 'declined' && material.description && (
                      <div className="mt-2 p-2 bg-red-50 border-l-4 border-red-400 rounded">
                        <p className="text-red-700 font-medium">Decline Reason:</p>
                        <p className="text-red-600">{material.description}</p>
                      </div>
                    )}

                    <p className="text-gray-600 mt-2 mb-3">
                      {material.description?.substring(0, 150)}...
                    </p>

                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Uploaded: {new Date(material.date_uploaded).toLocaleDateString()}</span>
                      <span>College: {colleges.find(c => c.id === material.college_id)?.name?.replace(/_/g, ' ') || 'N/A'}</span>
                    </div>

                    <div className="mt-3 flex space-x-2">
                      {material.status === 'pending' && (
                        <button
                          onClick={() => {
                            handleEditClick(material);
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

      {/* Edit Instructional Material Modal */}
      {isEditModalOpen && editingMaterial && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1000]">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Edit Material</h3>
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

              {/* Description Field */}
              <div className="form-group">
                <label className="block font-semibold text-gray-700">Description:</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="form-group">
                <label className="block font-semibold text-gray-700">Categories:</label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">-- Select a Category --</option>
                  {categories.map((category) => (
                    <option key={category.category_id} value={category.category_id}>
                      {category.category_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="block font-semibold text-gray-700">Campus:</label>
                <select
                  name="campus"
                  value={formData.campus}
                  onChange={handleInputChange}
                  className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                  required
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
                  value={formData.college_id}
                  onChange={handleCollegeChange}
                  className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">-- Select a College --</option>
                  {colleges.map((c) => (
                    <option key={c.college_id} value={c.college_id}>
                    {c.college_name?.replace(/_/g, ' ')}
                  </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="block font-semibold text-gray-700">Department:</label>
                <select
                  name="department_id"
                  value={formData.department_id}
                  onChange={handleInputChange}
                  className="w-full p-3 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={departments.length === 0}
                >
                  <option value="">-- Select a Department --</option>
                  {departments.length === 0 ? (
                    <option value="" disabled>No departments available</option>
                  ) : (
                    departments.map((d) => (
                      <option key={d.department_id} value={d.department_id}>
                        {d.department_name}
                      </option>
                    ))
                  )}
                </select>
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
                  Update Material
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
      )}

    </DefaultLayout>
  );
}