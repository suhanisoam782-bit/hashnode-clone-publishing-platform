
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  FileEdit,
  Trash2,
  Eye,
  RefreshCw,
  ArrowLeft,
  PenLine,
  Heart,
  MessageCircle,
  Sparkles,
  CalendarDays,
  LayoutDashboard,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Dashboard() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // FETCH MY POSTS
  const fetchMyPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("suhaniBlogToken");

      const response = await fetch(`${API_URL}/posts/mine`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch posts");
      }

      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  // DELETE BLOG
  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) {
      return;
    }

    try {
      setActionLoading(postId);

      const token = localStorage.getItem("suhaniBlogToken");

      const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete blog");
      }

      setPosts((prev) =>
        prev.filter((post) => post._id !== postId)
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading("");
    }
  };

  // PUBLISH DRAFT
  const handlePublish = async (postId) => {
    try {
      setActionLoading(postId);

      const token = localStorage.getItem("suhaniBlogToken");

      const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: "published",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to publish blog");
      }

      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId ? data.post : post
        )
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading("");
    }
  };

  // FILTER POSTS
  const filteredPosts = posts.filter((post) => {
    if (activeTab === "drafts") {
      return post.status === "draft";
    }

    if (activeTab === "published") {
      return post.status === "published";
    }

    return true;
  });

  const draftCount = posts.filter(
    (post) => post.status === "draft"
  ).length;

  const publishedCount = posts.filter(
    (post) => post.status === "published"
  ).length;

  const tabs = [
    { id: "all", label: "All Posts", count: posts.length },
    { id: "published", label: "Published", count: publishedCount },
    { id: "drafts", label: "Drafts", count: draftCount },
  ];

  return (
    <div className="min-h-screen bg-[#f5f6fc] pb-12">

      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <PenLine size={21} />
            </div>

            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                Suhani <span className="text-indigo-600">Blog</span>
              </h2>
              <p className="text-[11px] font-medium text-slate-400">
                CREATOR STUDIO
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Home</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pt-9 sm:px-8">

        {/* HERO SECTION */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-xl shadow-indigo-200 sm:p-10">

          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-28 right-1/3 h-60 w-60 rounded-full bg-violet-300/20 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">

            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-50">
                <Sparkles size={14} />
                YOUR CREATOR SPACE
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                My Dashboard
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-indigo-100 sm:text-base">
                Manage your stories, organize your drafts and share your ideas with the world.
              </p>
            </div>

            <button
              onClick={() => navigate("/write")}
              className="flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
            >
              <PenLine size={18} />
              Write a Blog
            </button>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <LayoutDashboard size={23} />
              </div>
              <span className="text-xs font-semibold text-slate-400">
                TOTAL CONTENT
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-slate-900">
              {posts.length}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              All your blog posts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <FileEdit size={23} />
              </div>
              <span className="text-xs font-semibold text-slate-400">
                IN PROGRESS
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-slate-900">
              {draftCount}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Unpublished drafts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Eye size={23} />
              </div>
              <span className="text-xs font-semibold text-slate-400">
                LIVE CONTENT
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-slate-900">
              {publishedCount}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Published articles
            </p>
          </div>
        </section>

        {/* STORIES SECTION */}
        <section>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Your Stories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Keep track of everything you've written.
              </p>
            </div>

            <button
              onClick={fetchMyPosts}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* TABS */}
          <div className="mb-5 flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"
                }`}
              >
                {tab.label}

                <span className={`rounded-md px-2 py-0.5 text-xs ${
                  activeTab === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* LOADING */}
          {loading && (
            <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading your stories...
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={fetchMyPosts}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && filteredPosts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <FileText size={30} />
              </div>

              <h3 className="text-xl font-bold text-slate-800">
                Nothing here yet!
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Your {activeTab === "all" ? "stories" : activeTab} will appear here.
              </p>

              <button
                onClick={() => navigate("/write")}
                className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
              >
                Create Your First Blog
              </button>
            </div>
          )}

          {/* BLOG CARDS */}
          {!loading && !error && filteredPosts.length > 0 && (
            <div className="grid grid-cols-1 gap-4">

              {filteredPosts.map((post) => (
                <article
                  key={post._id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row">

                    <div className={`hidden w-2 shrink-0 sm:block ${
                      post.status === "published"
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`} />

                    <div className="min-w-0 flex-1 p-5 sm:p-6">

                      <div className="mb-3 flex flex-wrap items-center gap-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          post.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            post.status === "published"
                              ? "bg-emerald-500"
                              : "bg-amber-500"
                          }`} />
                          {post.status === "published" ? "Published" : "Draft"}
                        </span>

                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays size={13} />
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h3 className="break-words text-lg font-extrabold text-slate-900 transition group-hover:text-indigo-700 sm:text-xl">
                        {post.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-slate-500">
                        {post.content}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {(post.tags || []).map((tag, index) => (
                          <span
                            key={`${tag}-${index}`}
                            className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Heart size={15} className="text-rose-500" />
                          {post.likes?.length || 0} Likes
                        </span>

                        <span className="flex items-center gap-1.5">
                          <MessageCircle size={15} className="text-indigo-500" />
                          {post.commentsCount || 0} Comments
                        </span>
                      </div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex flex-row flex-wrap gap-2 border-t border-slate-100 bg-slate-50/70 p-4 sm:w-44 sm:flex-col sm:justify-center sm:border-l sm:border-t-0">

                      {/* EDIT BUTTON */}
                      <button
                        onClick={() => navigate(`/write?edit=${post._id}`)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100 sm:flex-none"
                      >
                        <FileEdit size={16} />
                        Edit
                      </button>

                      {/* VIEW BUTTON */}
                      {post.status === "published" && (
                        <button
                          onClick={() => navigate(`/blog/${post._id}`)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 sm:flex-none"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      )}

                      {/* PUBLISH BUTTON */}
                      {post.status === "draft" && (
                        <button
                          disabled={actionLoading === post._id}
                          onClick={() => handlePublish(post._id)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50 sm:flex-none"
                        >
                          {actionLoading === post._id
                            ? "Please wait..."
                            : "Publish"}
                        </button>
                      )}

                      {/* DELETE BUTTON */}
                      <button
                        disabled={actionLoading === post._id}
                        onClick={() => handleDelete(post._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 sm:flex-none"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>

                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-12 border-t border-slate-200 pt-6 text-center">
          <p className="text-xs font-medium text-slate-400">
            Made with ♥ by Suhani Blog
          </p>
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
