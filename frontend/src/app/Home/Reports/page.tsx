"use client";

import { useMemo, useState } from "react";
import DefaultLayout from "@/components/Admin/DefaultLayout";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";

interface Article {
  article_id: number;
  title: string;
  author_name: string;
  co_authors: string[];
  college_name: string;
  department_name: string;
  status: "approved" | "declined" | "pending";
  date_uploaded: string;
  adviser_name: string;
  adviser2_name: string;
  panelist1_name: string;
  panelist2_name: string;
  panelist3_name: string;
  panelist4_name: string;
  panelist5_name: string;
  panelist6_name: string;
}

interface DropdownItem {
  id: number;
  name: string;
}

const sampleColleges: DropdownItem[] = [
  { id: 1, name: "College of Arts and Communication" },
  { id: 2, name: "College of Science" },
  { id: 3, name: "College of Education" },
];

const sampleDepartments: (DropdownItem & { college_id: number })[] = [
  { id: 1, college_id: 1, name: "Communication" },
  { id: 2, college_id: 1, name: "Languages" },
  { id: 3, college_id: 2, name: "Information Technology" },
  { id: 4, college_id: 2, name: "Biological Sciences" },
  { id: 5, college_id: 3, name: "Teacher Education" },
];

const sampleArticles: Article[] = [
  {
    article_id: 1,
    title: "Digital Library Services and Student Research Productivity",
    author_name: "Maria Santos",
    co_authors: ["Elena Cruz", "Ramon Lee"],
    college_name: "College of Science",
    department_name: "Information Technology",
    status: "approved",
    date_uploaded: "2026-02-14",
    adviser_name: "Dr. Lorna Reyes",
    adviser2_name: "",
    panelist1_name: "Prof. A. Lim",
    panelist2_name: "Prof. R. Gomez",
    panelist3_name: "Prof. C. Tan",
    panelist4_name: "",
    panelist5_name: "",
    panelist6_name: "",
  },
  {
    article_id: 2,
    title: "Community-Based Disaster Preparedness in Northern Samar",
    author_name: "Juan Dela Cruz",
    co_authors: [],
    college_name: "College of Arts and Communication",
    department_name: "Communication",
    status: "pending",
    date_uploaded: "2026-03-08",
    adviser_name: "Dr. Miguel Aquino",
    adviser2_name: "Dr. Tess Garcia",
    panelist1_name: "Prof. E. Santos",
    panelist2_name: "Prof. D. Uy",
    panelist3_name: "",
    panelist4_name: "",
    panelist5_name: "",
    panelist6_name: "",
  },
  {
    article_id: 3,
    title: "Instructional Material Development for Hybrid Learning",
    author_name: "Ana Reyes",
    co_authors: ["Nina Flores"],
    college_name: "College of Education",
    department_name: "Teacher Education",
    status: "declined",
    date_uploaded: "2026-04-21",
    adviser_name: "Dr. Helen Mateo",
    adviser2_name: "",
    panelist1_name: "Prof. J. Ramos",
    panelist2_name: "Prof. P. Cruz",
    panelist3_name: "Prof. S. Diaz",
    panelist4_name: "",
    panelist5_name: "",
    panelist6_name: "",
  },
];

export default function ReportsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [collegeFilter, setCollegeFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const departments = useMemo(() => {
    if (collegeFilter === "all") {
      return sampleDepartments;
    }

    return sampleDepartments.filter((department) => department.college_id === Number(collegeFilter));
  }, [collegeFilter]);

  const articles = useMemo(() => {
    return sampleArticles.filter((article) => {
      const matchesStatus = statusFilter === "all" || article.status === statusFilter;
      const selectedCollege = sampleColleges.find((college) => college.id === Number(collegeFilter));
      const selectedDepartment = sampleDepartments.find(
        (department) => department.id === Number(departmentFilter),
      );
      const matchesCollege = collegeFilter === "all" || article.college_name === selectedCollege?.name;
      const matchesDepartment =
        departmentFilter === "all" || article.department_name === selectedDepartment?.name;

      return matchesStatus && matchesCollege && matchesDepartment;
    });
  }, [collegeFilter, departmentFilter, statusFilter]);

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Reports" />
      <div className="container mt-5">
        <h2 className="text-center text-3xl font-bold">Article Reports</h2>

        <div className="row my-4">
          <div className="col-md-4">
            <label>Status:</label>
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div className="col-md-4">
            <label>College:</label>
            <select
              className="form-control"
              value={collegeFilter}
              onChange={(e) => {
                setCollegeFilter(e.target.value);
                setDepartmentFilter("all");
              }}
            >
              <option value="all">All Colleges</option>
              {sampleColleges.map((college) => (
                <option key={college.id} value={college.id}>
                  {college.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label>Department:</label>
            <select
              className="form-control"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered">
            <thead className="thead-dark">
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Co-Authors</th>
                <th>College</th>
                <th>Department</th>
                <th>Status</th>
                <th>Date Uploaded</th>
                <th>Adviser</th>
                <th>Adviser 2</th>
                <th>Panelist 1</th>
                <th>Panelist 2</th>
                <th>Panelist 3</th>
                <th>Panelist 4</th>
                <th>Panelist 5</th>
                <th>Panelist 6</th>
              </tr>
            </thead>
            <tbody>
              {articles.length === 0 ? (
                <tr>
                  <td colSpan={15} className="text-center text-muted">
                    No articles found.
                  </td>
                </tr>
              ) : (
                articles.map((article) => (
                  <tr key={article.article_id}>
                    <td>{article.title}</td>
                    <td>{article.author_name}</td>
                    <td>{article.co_authors.length > 0 ? article.co_authors.join(", ") : "None"}</td>
                    <td>{article.college_name}</td>
                    <td>{article.department_name}</td>
                    <td>
                      <span
                        className={`badge ${
                          article.status === "approved"
                            ? "badge-success"
                            : article.status === "declined"
                              ? "badge-danger"
                              : "badge-warning"
                        }`}
                      >
                        {article.status}
                      </span>
                    </td>
                    <td>{new Date(article.date_uploaded).toLocaleDateString()}</td>
                    <td>{article.adviser_name || "N/A"}</td>
                    <td>{article.adviser2_name || "N/A"}</td>
                    <td>{article.panelist1_name || "N/A"}</td>
                    <td>{article.panelist2_name || "N/A"}</td>
                    <td>{article.panelist3_name || "N/A"}</td>
                    <td>{article.panelist4_name || "N/A"}</td>
                    <td>{article.panelist5_name || "N/A"}</td>
                    <td>{article.panelist6_name || "N/A"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DefaultLayout>
  );
}
