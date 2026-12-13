
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Hash,
  ArrowLeft,
  Heart,
  CalendarDays,
  Loader2,
  BookOpen,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function TagDetails() {
  const { slug } = useParams();

  const [posts, setPosts] = useState([]);
  const [tagName, setTagName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTagPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/tags/${encodeURIComponent(slug)}/posts`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load articles");
        }

        setTagName(data.tag);
        setPosts(data.posts || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTagPosts();
  }, [slug]);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">

        {/* BACK BUTTON */}
        <Link
          to="/tags"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to all tags
        </Link>

        {/* HEADER */}
        <div className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white shadow-lg sm:p-10">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Hash size={30} />
          </div>

          <p className="text-sm font-medium text-indigo-100">
            Exploring topic
          </p>

          <h1 className="mt-2 text-3xl font-bold capitalize sm:text-4xl">
            {tagName || slug?.replace(/-/g, " ")}
          </h1>

          <p className="mt-3 text-sm text-indigo-100">
            Discover articles and tutorials about this topic.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
            <BookOpen size={16} />
            {posts.length} published articles
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-20 text-indigo-600">
            <Loader2 className="animate-spin" size={22} />
            Loading articles...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-600">
            {error}
          </div>
        )}

        {/* POSTS */}
        {!loading && !error && (
          <>
            <h2 className="mb-5 text-xl font-bold text-slate-800">
              Articles
            </h2>

            {posts.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
                <BookOpen className="mx-auto mb-3 text-slate-300" size={38} />
                <h3 className="font-semibold text-slate-700">
                  No published articles yet
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Check back later for new articles.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {posts.map((post) => (
                  <article
                    key={post._id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex flex-col sm:flex-row">
                      {post.coverImage && (
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="h-52 w-full object-cover sm:h-auto sm:w-56"
                        />
                      )}

                      <div className="flex-1 p-5 sm:p-6">
                        <h3 className="text-xl font-bold text-slate-800 transition hover:text-indigo-600">
                          {post.title}
                        </h3>

                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                          {post.content
                            ?.replace(/[#*`>\-|]/g, "")
                            .slice(0, 180)}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="font-semibold text-slate-700">
                            {post.author?.name || "Unknown Author"}
                          </span>

                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>

                          <span className="flex items-center gap-1">
                            <Heart size={14} />
                            {post.likes?.length || 0} likes
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {post.tags?.map((tag, index) => (
                            <span
                              key={index}
                              className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>

                        <Link
                          to={`/blog/${post._id}`}
                          className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800"
                        >
                          Read article
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default TagDetails;
