import http from "node:http";

const PORT = Number(process.env.PORT || 4000);

let users = [
  {
    id: 1,
    first_name: "Maria",
    last_name: "Santos",
    fullName: "Maria Santos",
    email: "student@example.com",
    password: "password",
    role: "student",
  },
  {
    id: 2,
    first_name: "Jose",
    last_name: "Reyes",
    fullName: "Jose Reyes",
    email: "employee@example.com",
    password: "password",
    role: "employee",
  },
  {
    id: 3,
    first_name: "Admin",
    last_name: "User",
    fullName: "Admin User",
    email: "admin@example.com",
    password: "password",
    role: "superadmin",
  },
];

let reviewers = [
  {
    evaluator_id: 1,
    firstName: "Demo",
    lastName: "Reviewer",
    first_name: "Demo",
    last_name: "Reviewer",
    username: "reviewer",
    email: "reviewer@example.com",
    password: "password",
    role: "Evaluator",
    departmentID: 3,
  },
];

const colleges = [
  { id: 1, name: "College of Arts and Communication", college_id: 1, college_name: "College of Arts and Communication" },
  { id: 2, name: "College of Science", college_id: 2, college_name: "College of Science" },
  { id: 3, name: "College of Education", college_id: 3, college_name: "College of Education" },
];

const departments = [
  { id: 1, name: "Communication", department_id: 1, department_name: "Communication", college_id: 1 },
  { id: 2, name: "Languages", department_id: 2, department_name: "Languages", college_id: 1 },
  { id: 3, name: "Information Technology", department_id: 3, department_name: "Information Technology", college_id: 2 },
  { id: 4, name: "Biological Sciences", department_id: 4, department_name: "Biological Sciences", college_id: 2 },
  { id: 5, name: "Teacher Education", department_id: 5, department_name: "Teacher Education", college_id: 3 },
];

const categories = [
  { id: 1, name: "Thesis", category_id: 1, category_name: "Thesis" },
  { id: 2, name: "Journal Article", category_id: 2, category_name: "Journal Article" },
  { id: 3, name: "Instructional Material", category_id: 3, category_name: "Instructional Material" },
];

let articles = [
  {
    article_id: 1,
    title: "Digital Library Services and Student Research Productivity",
    content: "A sample study about library services and student research output.",
    campus: "UEP-Main",
    college_id: 2,
    department_id: 3,
    category_id: 2,
    author_id: 1,
    author_name: "Maria Santos",
    co_authors: "Elena Cruz, Ramon Lee",
    adviser_id: "Jose Reyes",
    adviser2_id: "",
    panelist1_id: "Ana Lim",
    panelist2_id: "Ramon Gomez",
    panelist3_id: "Carla Tan",
    panelist4_id: "",
    panelist5_id: "",
    panelist6_id: "",
    evaluator_id: 1,
    date_uploaded: "2026-02-14 09:00:00",
    status: "approved",
    reason: null,
  },
  {
    article_id: 2,
    title: "Community-Based Disaster Preparedness in Northern Samar",
    content: "A sample article for reviewer and admin workflows.",
    campus: "UEP-Main",
    college_id: 1,
    department_id: 1,
    category_id: 1,
    author_id: 1,
    author_name: "Juan Dela Cruz",
    co_authors: "",
    adviser_id: "Miguel Aquino",
    adviser2_id: "Tess Garcia",
    panelist1_id: "Eva Santos",
    panelist2_id: "Dennis Uy",
    panelist3_id: "",
    panelist4_id: "",
    panelist5_id: "",
    panelist6_id: "",
    evaluator_id: 1,
    date_uploaded: "2026-03-08 10:30:00",
    status: "pending",
    reason: null,
  },
  {
    article_id: 3,
    title: "Instructional Material Development for Hybrid Learning",
    content: "A sample declined publication with a reason.",
    campus: "UEP-Main",
    college_id: 3,
    department_id: 5,
    category_id: 3,
    author_id: 1,
    author_name: "Ana Reyes",
    co_authors: "Nina Flores",
    adviser_id: "Helen Mateo",
    adviser2_id: "",
    panelist1_id: "James Ramos",
    panelist2_id: "Paula Cruz",
    panelist3_id: "Sofia Diaz",
    panelist4_id: "",
    panelist5_id: "",
    panelist6_id: "",
    evaluator_id: 1,
    date_uploaded: "2026-04-21 14:15:00",
    status: "declined",
    reason: "Needs clearer methodology.",
  },
];

let uploads = [
  {
    upload_id: 1,
    article_id: 1,
    file_name: "digital-library-services.pdf",
    upload_path: "https://example.com/digital-library-services.pdf",
    mime_type: "application/pdf",
    date_uploaded: "2026-02-14 09:01:00",
  },
  {
    upload_id: 2,
    article_id: 2,
    file_name: "disaster-preparedness.pdf",
    upload_path: "https://example.com/disaster-preparedness.pdf",
    mime_type: "application/pdf",
    date_uploaded: "2026-03-08 10:31:00",
  },
];

let instructionalMaterials = [
  {
    material_id: 1,
    title: "Hybrid Learning Module",
    description: "Sample instructional material for UI testing.",
    campus: "UEP-Main",
    college_id: 3,
    department_id: 5,
    category_id: 3,
    author_id: "1",
    co_authors: "Nina Flores",
    file_name: null,
    file_path: null,
    mime_type: null,
    date_uploaded: "2026-04-01 08:00:00",
    status: "pending",
    first_name: "Maria",
    last_name: "Santos",
    id: "1",
  },
];

const send = (res, status, data) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(data));
};

const readBody = async (req) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

const nextId = (items, field) => Math.max(0, ...items.map((item) => Number(item[field]) || 0)) + 1;

const enrichArticle = (article) => {
  const college = colleges.find((item) => item.college_id === Number(article.college_id));
  const department = departments.find((item) => item.department_id === Number(article.department_id));

  return {
    ...article,
    author_name: article.author_name || users.find((user) => user.id === Number(article.author_id))?.fullName || "Demo Author",
    college_name: college?.college_name || "N/A",
    department_name: department?.department_name || "N/A",
    adviser_name: article.adviser_id || "N/A",
    adviser2_name: article.adviser2_id || "",
    panelist1_name: article.panelist1_id || "",
    panelist2_name: article.panelist2_id || "",
    panelist3_name: article.panelist3_id || "",
    panelist4_name: article.panelist4_id || "",
    panelist5_name: article.panelist5_id || "",
    panelist6_name: article.panelist6_id || "",
  };
};

const asCoAuthorArray = (coAuthors) =>
  Array.isArray(coAuthors)
    ? coAuthors
    : String(coAuthors || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

const router = async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 200, {});

  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = req.method;

  if (path === "/" && method === "GET") {
    return send(res, 200, { message: "UEP Research Index mock backend is running" });
  }

  if (path === "/api/auth/login" && method === "POST") {
    const body = await readBody(req);
    const user = users.find((item) => item.email === body.email && item.password === body.password) || users[0];
    return send(res, 200, { message: "Login successful!", user, token: "demo-token" });
  }

  if (path === "/api/auth/login/reviewer" && method === "POST") {
    const body = await readBody(req);
    const reviewer =
      reviewers.find(
        (item) =>
          (item.email === body.email || item.username === body.email || item.username === body.username) &&
          item.password === body.password,
      ) || reviewers[0];
    return send(res, 200, { message: "Login successful!", user: reviewer, token: "demo-reviewer-token" });
  }

  if (path === "/api/auth/register" && method === "POST") {
    const body = await readBody(req);
    const user = {
      id: nextId(users, "id"),
      first_name: body.firstName || body.first_name || "New",
      last_name: body.lastName || body.last_name || "User",
      fullName: `${body.firstName || body.first_name || "New"} ${body.lastName || body.last_name || "User"}`,
      email: body.email,
      password: body.password || "password",
      role: body.role || "student",
    };
    users.push(user);
    return send(res, 201, { message: "Registration successful", user });
  }

  if (path === "/api/users/role/employee" && method === "GET") {
    return send(res, 200, users.filter((user) => user.role === "employee"));
  }

  if (path.startsWith("/api/users/") && method === "GET") {
    const id = Number(path.split("/").pop());
    return send(res, 200, users.find((user) => user.id === id) || users[0]);
  }

  if (path.startsWith("/api/reviewer/") && !path.includes("/articles/") && method === "GET") {
    const id = Number(path.split("/").pop());
    return send(res, 200, reviewers.find((reviewer) => reviewer.evaluator_id === id) || reviewers[0]);
  }

  if (path === "/api/colleges" || path === "/colleges") {
    return send(res, 200, colleges);
  }

  if (path === "/api/categories") {
    return send(res, 200, categories);
  }

  if (path.startsWith("/api/departments/collegeid/") && method === "GET") {
    const collegeId = Number(path.split("/").pop());
    return send(res, 200, departments.filter((department) => department.college_id === collegeId));
  }

  if (path === "/department" && method === "GET") {
    const collegeId = Number(url.searchParams.get("college_id"));
    return send(res, 200, departments.filter((department) => department.college_id === collegeId));
  }

  if (path === "/api/uploads" && method === "GET") {
    return send(res, 200, uploads);
  }

  if (path === "/api/uploads" && method === "POST") {
    const body = await readBody(req);
    const upload = { upload_id: nextId(uploads, "upload_id"), ...body };
    uploads.push(upload);
    return send(res, 201, upload);
  }

  if (path.startsWith("/api/uploads/article/") && method === "GET") {
    const articleId = Number(path.split("/").pop());
    return send(res, 200, uploads.filter((upload) => Number(upload.article_id) === articleId));
  }

  if (path === "/api/articles/search" && method === "GET") {
    const keyword = (url.searchParams.get("keyword") || "").toLowerCase();
    return send(
      res,
      200,
      articles.filter(
        (article) =>
          article.title.toLowerCase().includes(keyword) ||
          article.content.toLowerCase().includes(keyword) ||
          String(article.author_name).toLowerCase().includes(keyword),
      ),
    );
  }

  if (path === "/api/articles" && method === "GET") {
    return send(res, 200, articles.map(enrichArticle));
  }

  if (path === "/api/articles" && method === "POST") {
    const body = await readBody(req);
    const article = {
      article_id: nextId(articles, "article_id"),
      author_name: users.find((user) => user.id === Number(body.author_id))?.fullName || "Demo Author",
      evaluator_id: 1,
      ...body,
      status: body.status || "pending",
      date_uploaded: body.date_uploaded || new Date().toISOString().slice(0, 19).replace("T", " "),
    };
    articles.push(article);
    return send(res, 201, article);
  }

  if (path.startsWith("/api/articles/author/") && method === "GET") {
    const authorId = path.split("/").pop();
    return send(res, 200, articles.filter((article) => String(article.author_id) === String(authorId)));
  }

  if (path.startsWith("/api/reviewer/articles/evaluator_id/") && method === "GET") {
    const evaluatorId = Number(path.split("/").pop());
    const status = url.searchParams.get("status");
    const reviewerArticles = articles.filter(
      (article) =>
        Number(article.evaluator_id) === evaluatorId && (!status || String(article.status) === String(status)),
    );
    return send(res, 200, reviewerArticles.map(enrichArticle));
  }

  if (path.startsWith("/api/articles/") && path.endsWith("/status") && method === "PUT") {
    const id = Number(path.split("/").at(-2));
    const body = await readBody(req);
    articles = articles.map((article) =>
      article.article_id === id ? { ...article, status: body.status, reason: body.reason || null } : article,
    );
    return send(res, 200, { message: `Article marked as ${body.status}` });
  }

  if (path.startsWith("/api/articles/") && method === "GET") {
    const id = Number(path.split("/").pop());
    const article = articles.find((item) => item.article_id === id);
    return article ? send(res, 200, enrichArticle(article)) : send(res, 404, { message: "Article not found" });
  }

  if (path.startsWith("/api/articles/") && method === "PUT") {
    const id = Number(path.split("/").pop());
    const body = await readBody(req);
    articles = articles.map((article) => (article.article_id === id ? { ...article, ...body } : article));
    return send(res, 200, { message: "Article updated" });
  }

  if (path.startsWith("/api/articles/") && method === "DELETE") {
    const id = Number(path.split("/").pop());
    articles = articles.filter((article) => article.article_id !== id);
    uploads = uploads.filter((upload) => Number(upload.article_id) !== id);
    return send(res, 200, { message: "Article deleted" });
  }

  if (path === "/api/reports" && method === "GET") {
    const status = url.searchParams.get("status") || "all";
    const college = url.searchParams.get("college") || "all";
    const department = url.searchParams.get("department") || "all";
    const reportRows = articles.map(enrichArticle).filter((article) => {
      const statusMatch = status === "all" || article.status === status;
      const collegeMatch = college === "all" || String(article.college_id) === college;
      const departmentMatch = department === "all" || String(article.department_id) === department;
      return statusMatch && collegeMatch && departmentMatch;
    }).map((article) => ({ ...article, co_authors: asCoAuthorArray(article.co_authors) }));
    return send(res, 200, reportRows);
  }

  if (path.startsWith("/api/instructional_materials/author/") && method === "GET") {
    const authorId = path.split("/").pop();
    return send(
      res,
      200,
      instructionalMaterials.filter((material) => String(material.author_id) === String(authorId)),
    );
  }

  if (path === "/api/instructional_materials" && method === "POST") {
    const body = await readBody(req);
    const material = {
      material_id: nextId(instructionalMaterials, "material_id"),
      ...body,
      date_uploaded: body.date_uploaded || new Date().toISOString().slice(0, 19).replace("T", " "),
    };
    instructionalMaterials.push(material);
    return send(res, 201, material);
  }

  if (path.startsWith("/api/instructional_materials/") && method === "PUT") {
    const id = Number(path.split("/").pop());
    const body = await readBody(req);
    instructionalMaterials = instructionalMaterials.map((material) =>
      material.material_id === id ? { ...material, ...body } : material,
    );
    return send(res, 200, { message: "Instructional material updated" });
  }

  return send(res, 404, { message: `No mock route for ${method} ${path}` });
};

http.createServer((req, res) => {
  router(req, res).catch((error) => {
    console.error(error);
    send(res, 500, { message: "Internal server error" });
  });
}).listen(PORT, () => {
  console.log(`UEP Research Index mock backend running at http://localhost:${PORT}`);
});
