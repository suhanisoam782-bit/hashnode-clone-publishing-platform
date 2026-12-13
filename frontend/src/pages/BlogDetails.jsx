import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Tag,
  AlertCircle,
  RefreshCw,
  Code2,
  Heart,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";

// Get logged-in user ID
const getCurrentUserId = () => {
  try {
    const savedUser = localStorage.getItem("suhaniBlogDemoUser");

    if (!savedUser) return null;

    const user = JSON.parse(savedUser);

    return user._id || user.id || user.user?._id || user.user?.id || null;
  } catch {
    return null;
  }
};

function BlogDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LIKE STATES
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const [likeError, setLikeError] = useState("");

  // COMMENT STATES
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [commentSuccess, setCommentSuccess] = useState("");

  const currentUserId = getCurrentUserId();
  const token = localStorage.getItem("suhaniBlogToken");

  // FETCH BLOG
  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `http://localhost:5000/api/posts/${id}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Article could not be found.");
        }

        const currentBlog = data.post;

        setBlog(currentBlog);

        const likes = Array.isArray(currentBlog.likes)
          ? currentBlog.likes
          : [];

        setLikesCount(likes.length);

        const userId = getCurrentUserId();

        const alreadyLiked = userId
          ? likes.some((like) => {
              const likedUserId =
                typeof like === "string" ? like : like?._id;

              return likedUserId?.toString() === userId.toString();
            })
          : false;

        setIsLiked(alreadyLiked);
      } catch (err) {
        setError(
          err.message === "Failed to fetch"
            ? "Cannot connect to the server. Please check your backend."
            : err.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  // FETCH COMMENTS
  const fetchComments = async () => {
    try {
      setCommentsLoading(true);
      setCommentError("");

      const response = await fetch(
        `http://localhost:5000/api/posts/${id}/comments`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch comments.");
      }

      setComments(data.comments || []);
    } catch (err) {
      setCommentError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server."
          : err.message
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [id]);

  // LIKE / UNLIKE BLOG
  const handleLike = async () => {
    try {
      setLikeError("");

      const savedToken = localStorage.getItem("suhaniBlogToken");

      if (!savedToken) {
        setLikeError("Please login to like this article.");
        return;
      }

      if (isLiking) return;

      setIsLiking(true);

      const response = await fetch(
        `http://localhost:5000/api/posts/${id}/like`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to like this article.");
      }

      setIsLiked(data.isLiked);
      setLikesCount(data.likesCount);
    } catch (err) {
      setLikeError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server."
          : err.message
      );
    } finally {
      setIsLiking(false);
    }
  };

  // ADD COMMENT
  const handleAddComment = async (e) => {
    e.preventDefault();

    const savedToken = localStorage.getItem("suhaniBlogToken");

    if (!savedToken) {
      setCommentError("Please login to add a comment.");
      return;
    }

    if (!commentText.trim()) {
      setCommentError("Please write something before submitting.");
      return;
    }

    try {
      setCommentSubmitting(true);
      setCommentError("");
      setCommentSuccess("");

      const response = await fetch(
        `http://localhost:5000/api/posts/${id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${savedToken}`,
          },
          body: JSON.stringify({
            content: commentText.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to add comment.");
      }

      setComments((previousComments) => [
        data.comment,
        ...previousComments,
      ]);

      setCommentText("");
      setCommentSuccess("Your comment was added successfully!");

      setTimeout(() => setCommentSuccess(""), 3000);
    } catch (err) {
      setCommentError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server."
          : err.message
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  // DELETE COMMENT
  const handleDeleteComment = async (commentId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmDelete) return;

    const savedToken = localStorage.getItem("suhaniBlogToken");

    if (!savedToken) {
      setCommentError("Please login to delete your comment.");
      return;
    }

    try {
      setCommentError("");

      const response = await fetch(
        `http://localhost:5000/api/posts/${id}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete comment.");
      }

      setComments((previousComments) =>
        previousComments.filter((comment) => comment._id !== commentId)
      );
    } catch (err) {
      setCommentError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server."
          : err.message
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getReadTime = (content) => {
    const words = (content || "").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading article...
          </p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={42} />

          <h2 className="text-xl font-bold text-slate-900">
            Article not available
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "The article you are looking for does not exist."}
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Try again
            </button>

            <button
              onClick={() => navigate("/home")}
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const author = blog.author || {};

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-800">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight"
          >
            <Code2
              className="rounded-lg bg-indigo-600 p-1 text-white"
              size={30}
            />
            <span>
              Suhani<span className="text-indigo-600">Blog.</span>
            </span>
          </button>

          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <ArrowLeft size={16} />
            Back to articles
          </button>
        </div>
      </header>

      {/* ARTICLE */}
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-6 sm:p-10">
            {/* TAGS */}
            {blog.tags?.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {blog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* TITLE */}
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              {blog.title}
            </h1>

            <p className="mt-5 text-base leading-7 text-slate-500 sm:text-lg">
              Discover ideas, learn something new, and grow your development
              skills with the Suhani Blog community.
            </p>

            {/* AUTHOR AND DATE */}
            <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-slate-100 py-5">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-lg font-bold text-indigo-600">
                {author.profileImage ? (
                  <img
                    src={author.profileImage}
                    alt={author.name || "Author"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (author.name || "D").charAt(0).toUpperCase()
                )}
              </div>

              <div>
                <p className="font-bold text-slate-900">
                  {author.name || "Developer"}
                </p>
                <p className="text-sm text-slate-500">
                  @{author.username || "developer"}
                </p>
              </div>

              <div className="ml-auto flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={15} />
                  {formatDate(blog.createdAt)}
                </span>

                <span className="flex items-center gap-1.5">
                  <Clock size={15} />
                  {getReadTime(blog.content)} min read
                </span>
              </div>
            </div>

            {/* COVER IMAGE */}
            {blog.coverImage && (
              <div className="mt-8 overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={blog.coverImage}
                  alt={blog.title}
                  className="max-h-[450px] w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            {/* ARTICLE CONTENT */}
            
{/* ARTICLE CONTENT */}
<div className="mt-10">
  <div className="mb-5 flex items-center gap-2 text-sm font-bold text-indigo-600">
    <UserRound size={17} />
    Article
  </div>

  <div className="break-words text-base leading-8 text-slate-700 sm:text-lg sm:leading-9">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => (
          <h1 className="mb-5 mt-9 text-3xl font-extrabold text-slate-900">
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <h2 className="mb-4 mt-8 border-b border-slate-200 pb-2 text-2xl font-bold text-slate-900">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="mb-3 mt-6 text-xl font-bold text-slate-900">
            {children}
          </h3>
        ),
        p: ({ children }) => (
          <p className="mb-5 leading-8 text-slate-700">
            {children}
          </p>
        ),
        ul: ({ children }) => (
          <ul className="mb-5 ml-6 list-disc space-y-2">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-5 ml-6 list-decimal space-y-2">
            {children}
          </ol>
        ),
        li: ({ children }) => (
          <li className="pl-1">{children}</li>
        ),
        blockquote: ({ children }) => (
          <blockquote className="my-6 border-l-4 border-indigo-500 bg-indigo-50 px-5 py-3 italic text-slate-700">
            {children}
          </blockquote>
        ),
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer"
            className="font-semibold text-indigo-600 underline hover:text-indigo-800">
            {children}
          </a>
        ),
        pre: ({ children }) => (
          <pre className="my-6 overflow-x-auto rounded-xl bg-slate-950 p-5 text-sm leading-7 text-slate-100">
            {children}
          </pre>
        ),
        code: ({ className, children, ...props }) => (
          <code
            className={className ? "font-mono text-sm text-slate-100" : "rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-sm text-indigo-700"}
            {...props}
          >
            {children}
          </code>
        ),
        table: ({ children }) => (
          <div className="my-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              {children}
            </table>
          </div>
        ),
        th: ({ children }) => (
          <th className="border border-slate-200 bg-slate-100 px-4 py-3 font-bold">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border border-slate-200 px-4 py-3">
            {children}
          </td>
        ),
        hr: () => <hr className="my-8 border-slate-200" />,
      }}
    >
      {blog.content || ""}
    </ReactMarkdown>
  </div>
</div>


            {/* LIKE SECTION */}
            <div className="mt-10 border-y border-slate-100 py-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Enjoyed this article?
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Show your appreciation to the author.
                  </p>
                </div>

                <button
                  onClick={handleLike}
                  disabled={isLiking}
                  aria-pressed={isLiked}
                  className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isLiked
                      ? "bg-rose-100 text-rose-600 hover:bg-rose-200"
                      : "bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  }`}
                >
                  <Heart
                    size={20}
                    className={isLiked ? "fill-current" : ""}
                  />
                  {isLiking ? "Please wait..." : isLiked ? "Liked" : "Like"}
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs">
                    {likesCount}
                  </span>
                </button>
              </div>

              {likeError && (
                <p className="mt-3 text-sm font-medium text-red-500">
                  {likeError}
                </p>
              )}
            </div>

            {/* BOTTOM TAGS */}
            {blog.tags?.length > 0 && (
              <div className="mt-10 border-t border-slate-100 pt-6">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Tag size={17} className="text-indigo-600" />
                  Topics covered
                </div>

                <div className="flex flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* COMMENTS SECTION */}
            <section className="mt-12 border-t border-slate-100 pt-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <MessageCircle size={22} />
                </div>

                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Comments
                  </h2>
                  <p className="text-sm text-slate-500">
                    {comments.length}{" "}
                    {comments.length === 1 ? "comment" : "comments"} on this
                    article
                  </p>
                </div>
              </div>

              {/* ADD COMMENT FORM */}
              <form
                onSubmit={handleAddComment}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
              >
                <label
                  htmlFor="comment"
                  className="mb-3 block text-sm font-bold text-slate-800"
                >
                  Share your thoughts
                </label>

                <textarea
                  id="comment"
                  rows="4"
                  maxLength="2000"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a meaningful comment..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    {commentText.length}/2000 characters
                  </span>

                  <button
                    type="submit"
                    disabled={commentSubmitting || !commentText.trim()}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={16} />
                    {commentSubmitting ? "Posting..." : "Post Comment"}
                  </button>
                </div>

                {!token && (
                  <p className="mt-3 text-xs text-amber-600">
                    Please login to post a comment.
                  </p>
                )}
              </form>

              {commentError && (
                <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {commentError}
                </p>
              )}

              {commentSuccess && (
                <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                  {commentSuccess}
                </p>
              )}

              {/* COMMENTS LIST */}
              <div className="mt-8 space-y-5">
                {commentsLoading ? (
                  <div className="py-8 text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                    <p className="text-sm text-slate-500">
                      Loading comments...
                    </p>
                  </div>
                ) : comments.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center">
                    <MessageCircle
                      size={32}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <h3 className="font-bold text-slate-700">
                      No comments yet
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Be the first to share your thoughts!
                    </p>
                  </div>
                ) : (
                  comments.map((comment) => {
                    const commentAuthor = comment.author || {};
                    const commentAuthorId =
                      typeof comment.author === "string"
                        ? comment.author
                        : commentAuthor._id;

                    const isOwnComment =
                      currentUserId &&
                      commentAuthorId?.toString() ===
                        currentUserId.toString();

                    return (
                      <div
                        key={comment._id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-bold text-indigo-600">
                            {commentAuthor.profileImage ? (
                              <img
                                src={commentAuthor.profileImage}
                                alt={commentAuthor.name || "User"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              (commentAuthor.name || "U")
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="font-bold text-slate-900">
                                  {commentAuthor.name || "User"}
                                </p>
                                <p className="text-xs text-slate-400">
                                  @{commentAuthor.username || "user"} ·{" "}
                                  {formatDate(comment.createdAt)}
                                </p>
                              </div>

                              {isOwnComment && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteComment(comment._id)
                                  }
                                  title="Delete your comment"
                                  className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                                >
                                  <Trash2 size={15} />
                                  Delete
                                </button>
                              )}
                            </div>

                            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                              {comment.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* FOOTER */}
          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:items-center sm:px-10">
            <p className="text-sm text-slate-500">
              Thanks for reading. Keep learning and keep building!
            </p>

            <button
              onClick={() => navigate("/home")}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <ArrowLeft size={16} />
              Explore more articles
            </button>
          </div>
        </article>
      </main>
    </div>
  );
}

export default BlogDetails;
