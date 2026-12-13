
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Hash,
  Search,
  BookOpen,
  ArrowRight,
  Loader2,
  Tags as TagsIcon,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Tags() {
  const [tags, setTags] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch(`${API_URL}/tags`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load tags");
        }

        setTags(data.tags || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTags();
  }, []);

  const filteredTags = tags.filter((tag) =>
    tag.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-indigo-600">
            <TagsIcon size={20} />
            <span className="text-sm font-semibold uppercase tracking-wider">
              Explore Topics
            </span>
          </div>

          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Discover Tags
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Explore topics, discover interesting articles, and learn
            something new from the developer community.
          </p>
        </div>

        {/* SEARCH */}
        <div className="mb-8 max-w-xl">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <Search className="text-slate-400" size={20} />

            <input
              type="text"
              placeholder="Search tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-700 outline-none"
            />
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-20 text-indigo-600">
            <Loader2 className="animate-spin" size={22} />
            Loading tags...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-600">
            {error}
          </div>
        )}

        {/* TAGS */}
        {!loading && !error && (
          <>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                All Topics
              </h2>

              <span className="text-sm text-slate-500">
                {filteredTags.length} tags found
              </span>
            </div>

            {filteredTags.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
                <Hash className="mx-auto mb-3 text-slate-300" size={36} />
                <h3 className="font-semibold text-slate-700">
                  No tags found
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Try searching with another keyword.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTags.map((tag) => (
                  <Link
                    key={tag._id}
                    to={`/tags/${tag.slug}`}
                    className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                        <Hash size={23} />
                      </div>

                      <ArrowRight
                        size={20}
                        className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                      />
                    </div>

                    <h3 className="text-xl font-bold capitalize text-slate-800">
                      {tag.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">
                      {tag.description || `Explore articles about ${tag.name}.`}
                    </p>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
                      <BookOpen size={16} className="text-indigo-500" />
                      <span>
                        {tag.postsCount || 0} published articles
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Tags;
