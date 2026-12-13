
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Image,
  Plus,
  X,
  Save,
  Send,
  FileText,
  Sparkles,
  Code2,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Write() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);

  const [title, setTitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [content, setContent] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingPost, setIsLoadingPost] = useState(isEditMode);

  // LOAD EXISTING BLOG OR OLD LOCAL DRAFT
  useEffect(() => {
    const loadEditor = async () => {
      if (isEditMode) {
        try {
          const token = localStorage.getItem("suhaniBlogToken");

          const response = await fetch(`${API_URL}/posts/mine`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Unable to load blog");
          }

          const post = data.posts.find((item) => item._id === editId);

          if (!post) {
            throw new Error("Blog not found in your dashboard.");
          }

          setTitle(post.title || "");
          setContent(post.content || "");
          setCoverImage(post.coverImage || "");
          setTags(Array.isArray(post.tags) ? post.tags : []);
        } catch (err) {
          setError(err.message);
        } finally {
          setIsLoadingPost(false);
        }

        return;
      }

      // Load old locally saved draft for compatibility
      const savedDraft = localStorage.getItem("suhaniBlogDraft");

      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);

          setTitle(draft.title || "");
          setCoverImage(draft.coverImage || "");
          setContent(draft.content || "");
          setTags(Array.isArray(draft.tags) ? draft.tags : []);
        } catch (err) {
          console.error("Error loading draft:", err);
          setError("Unable to load your saved draft.");
        }
      }
    };

    loadEditor();
  }, [editId, isEditMode]);

  // ADD TAG
  const addTag = () => {
    const newTag = tagInput.trim().replace(/^#/, "");

    if (!newTag) return;

    if (tags.some((tag) => tag.toLowerCase() === newTag.toLowerCase())) {
      setMessage("This tag has already been added.");
      return;
    }

    setTags((prev) => [...prev, newTag]);
    setTagInput("");
    setMessage("");
  };

  // REMOVE TAG
  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  // SAVE DRAFT OR UPDATE EXISTING BLOG
  const saveDraft = async () => {
    setMessage("");
    setError("");

    if (!title.trim() && !content.trim()) {
      setError("Please enter a title or content first.");
      return;
    }

    const token = localStorage.getItem("suhaniBlogToken");

    if (!token) {
      setError("Please login again.");
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        coverImage: coverImage.trim(),
        tags,
        status: "draft",
      };

      const response = await fetch(
        isEditMode ? `${API_URL}/posts/${editId}` : `${API_URL}/posts`,
        {
          method: isEditMode ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save draft.");
      }

      localStorage.removeItem("suhaniBlogDraft");
      setMessage("Draft saved successfully!");

      if (!isEditMode) {
        setTimeout(() => navigate("/dashboard"), 800);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // PUBLISH NEW BLOG OR UPDATE EXISTING BLOG
  const publishArticle = async () => {
    setMessage("");
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Please add an article title and content.");
      return;
    }

    const token = localStorage.getItem("suhaniBlogToken");

    if (!token) {
      setError("Your login session is missing. Please sign in again.");
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        coverImage: coverImage.trim(),
        tags,
        status: "published",
      };

      const response = await fetch(
        isEditMode ? `${API_URL}/posts/${editId}` : `${API_URL}/posts`,
        {
          method: isEditMode ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to publish article.");
      }

      localStorage.removeItem("suhaniBlogDraft");
      setMessage(isEditMode ? "Blog updated and published!" : "Article published successfully!");

      setTimeout(() => navigate("/dashboard"), 900);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to backend. Please check your server."
          : err.message
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingPost) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f9fc]">
        <p className="font-semibold text-indigo-600">Loading your article...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-800">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-4 sm:px-8">

          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2 text-2xl font-extrabold tracking-tight"
          >
            <Code2 className="h-8 w-8 rounded-lg bg-indigo-600 p-1 text-white" />
            <span>
              Suhani<span className="text-indigo-600">Blog.</span>
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-500 sm:block">
              {isEditMode ? "Editing article" : "New article"}
            </span>

            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>

            <button
              onClick={saveDraft}
              disabled={isSaving}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold transition hover:bg-slate-50 disabled:opacity-60 sm:px-4"
            >
              <Save size={16} />
              <span className="hidden sm:inline">Save draft</span>
            </button>

            <button
              onClick={publishArticle}
              disabled={isSaving}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <Send size={15} />
              {isSaving ? "Saving..." : isEditMode ? "Update & Publish" : "Publish"}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[3px] text-indigo-600">
            <Sparkles size={15} />
            Your creative space
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {isEditMode ? "Edit your article" : "Create a new article"}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
            Share your knowledge, ideas and experiences with developers.
          </p>
        </div>

        {message && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            {message}
            <button onClick={() => setMessage("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
            <button onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* EDITOR CARD */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 px-5 py-4 sm:px-8">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <FileText size={18} className="text-indigo-600" />
              Article details
            </div>
          </div>

          <div className="space-y-8 p-5 sm:p-8">

            {/* TITLE */}
            <div>
              <label className="mb-3 block text-sm font-bold text-slate-800">
                Article title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={150}
                placeholder="Enter an interesting title..."
                className="w-full border-0 border-b-2 border-slate-100 bg-transparent py-3 text-2xl font-bold text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-indigo-500 sm:text-3xl"
              />

              <p className="mt-2 text-right text-xs text-slate-400">
                {title.length}/150 characters
              </p>
            </div>

            {/* COVER IMAGE */}
            <div>
              <label className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                <Image size={17} className="text-indigo-600" />
                Cover image
              </label>

              <input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Paste your cover image URL..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
              />

              {coverImage && (
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="mt-4 max-h-64 w-full rounded-xl object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>

            {/* CONTENT */}
            <div>
              <label className="mb-3 block text-sm font-bold text-slate-800">
                Article content
              </label>

              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="text-xs font-semibold text-slate-600">
                    Write your story
                  </span>
                  <span className="text-xs text-slate-400">
                    Start sharing your knowledge
                  </span>
                </div>

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing your article here..."
                  className="min-h-[350px] w-full resize-y border-0 bg-white p-5 text-sm leading-8 text-slate-700 outline-none placeholder:text-slate-300 sm:min-h-[450px]"
                />

                <div className="border-t border-slate-100 px-4 py-3 text-right text-xs text-slate-400">
                  {content.length} characters
                </div>
              </div>
            </div>

            {/* TAGS */}
            <div>
              <label className="mb-3 block text-sm font-bold text-slate-800">
                Topics and tags
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="e.g. React, JavaScript, Node.js"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />

                <button
                  type="button"
                  onClick={addTag}
                  className="flex items-center gap-1 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-600 transition hover:bg-indigo-100"
                >
                  <Plus size={16} />
                  Add
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Add relevant tags to help readers discover your article.
              </p>
            </div>
          </div>

          {/* BOTTOM ACTIONS */}
          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 bg-slate-50 px-5 py-5 sm:flex-row sm:items-center sm:px-8">

            <p className="max-w-md text-xs leading-5 text-slate-500">
              Your ideas matter. Write something valuable and share it with
              the developer community.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={saveDraft}
                disabled={isSaving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 sm:flex-none"
              >
                <Save size={16} />
                Save draft
              </button>

              <button
                onClick={publishArticle}
                disabled={isSaving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-60 sm:flex-none"
              >
                <Send size={15} />
                {isSaving ? "Saving..." : isEditMode ? "Update & Publish" : "Publish article"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Write;
