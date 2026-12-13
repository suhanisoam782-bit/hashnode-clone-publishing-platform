
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  PenLine,
  Bell,
  Moon,
  Sun,
  Home as HomeIcon,
  Compass,
  FileText,
  Bookmark,
  MoreHorizontal,
  ChevronRight,
  Plus,
  Heart,
  MessageCircle,
  Clock,
  Users,
  LayoutDashboard,
  Code2,
  Hash,
  TrendingUp,
  X,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";

import "./Home.css";

const API = "http://localhost:5000/api";

function Home() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [activeNav, setActiveNav] = useState("My Feed");
  const [activeTab, setActiveTab] = useState("Relevant");
  const [exploreTab, setExploreTab] = useState("Trending");

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [followedAuthors, setFollowedAuthors] = useState([]);
  const [followLoadingId, setFollowLoadingId] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);

  const [likeLoadingIds, setLikeLoadingIds] = useState([]);

  // NOTIFICATIONS
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const [savedPosts, setSavedPosts] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("suhaniSavedPosts") || "[]"
      );
    } catch {
      return [];
    }
  });

  const getUser = () => {
    try {
      return JSON.parse(
        localStorage.getItem("suhaniBlogDemoUser") || "{}"
      );
    } catch {
      return {};
    }
  };

  const user = getUser();
  const currentUserId = String(user.id || user._id || "");
  const token = localStorage.getItem("suhaniBlogToken");

  // FETCH PUBLISHED BLOGS
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API}/posts`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load articles."
          );
        }

        setBlogs(data.posts || []);
      } catch (err) {
        setError(
          err.message === "Failed to fetch"
            ? "Cannot connect to backend. Please check your server."
            : err.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // LOAD FOLLOWING LIST FROM DATABASE
  useEffect(() => {
    const fetchFollowing = async () => {
      if (!token) {
        setProfileLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API}/users/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not load following list."
          );
        }

        const following =
          data.user?.following || data.following || [];

        const ids = following
          .map((item) =>
            typeof item === "string" ? item : item._id
          )
          .filter(Boolean);

        setFollowedAuthors(ids);

        localStorage.setItem(
          "suhaniFollowedAuthors",
          JSON.stringify(ids)
        );
      } catch (err) {
        console.error("Following list error:", err);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchFollowing();
  }, [token]);

  // FETCH NOTIFICATIONS
  const fetchNotifications = async () => {
    if (!token) return;

    try {
      setNotificationLoading(true);

      const response = await fetch(`${API}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load notifications."
        );
      }

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error("Notifications error:", err);
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [token]);

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));

      try {
        const response = await fetch(
          `${API}/notifications/${notification._id}/read`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not mark notification as read."
          );
        }
      } catch (err) {
        console.error("Mark notification read error:", err);
        fetchNotifications();
      }
    }

    setNotificationOpen(false);

    const postId =
      notification.post?._id ||
      notification.post ||
      notification.postId;

    if (postId) {
      navigate(`/blog/${postId}`);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!token || unreadCount === 0) return;

    try {
      const response = await fetch(
        `${API}/notifications/read-all`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not mark all as read."
        );
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      alert(err.message);
    }
  };

  // TAG COUNTS
  const tagList = useMemo(() => {
    const counts = {};

    blogs.forEach((blog) => {
      (blog.tags || []).forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [blogs]);

  const trendingTags = tagList.slice(0, 6);

  // UNIQUE AUTHORS
  const authors = useMemo(() => {
    const unique = new Map();

    blogs.forEach((blog) => {
      if (blog.author?._id) {
        unique.set(blog.author._id, blog.author);
      }
    });

    return [...unique.values()];
  }, [blogs]);

  // SEARCH FILTER
  const searchedBlogs = useMemo(() => {
    const term = search.toLowerCase().trim();

    return blogs.filter((blog) => {
      const searchable = [
        blog.title,
        blog.content,
        (blog.tags || []).join(" "),
        blog.author?.name,
        blog.author?.username,
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(term);
    });
  }, [blogs, search]);

  // MY FEED
  const myFeedBlogs = useMemo(() => {
    return searchedBlogs.filter((blog) => {
      const authorId = blog.author?._id;

      return (
        followedAuthors.includes(authorId) ||
        (currentUserId && authorId === currentUserId)
      );
    });
  }, [searchedBlogs, followedAuthors, currentUserId]);

  // SORT FEED
  const sortedFeed = useMemo(() => {
    const result = [...myFeedBlogs];

    if (activeTab === "Featured") {
      result.sort(
        (a, b) =>
          (b.likes?.length || 0) - (a.likes?.length || 0)
      );
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      );
    }

    return result;
  }, [myFeedBlogs, activeTab]);

  // BOOKMARKS
  const toggleSave = (id) => {
    const updated = savedPosts.includes(id)
      ? savedPosts.filter((postId) => postId !== id)
      : [...savedPosts, id];

    setSavedPosts(updated);

    localStorage.setItem(
      "suhaniSavedPosts",
      JSON.stringify(updated)
    );
  };

  // FOLLOW / UNFOLLOW
  const toggleFollow = async (authorId) => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    try {
      setFollowLoadingId(authorId);

      const response = await fetch(
        `${API}/users/${authorId}/follow`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Follow action failed."
        );
      }

      setFollowedAuthors((previous) => {
        const updated = data.isFollowing
          ? [...new Set([...previous, authorId])]
          : previous.filter((id) => id !== authorId);

        localStorage.setItem(
          "suhaniFollowedAuthors",
          JSON.stringify(updated)
        );

        return updated;
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setFollowLoadingId("");
    }
  };

  // LIKE / UNLIKE
  const toggleLike = async (blogId) => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    if (likeLoadingIds.includes(blogId)) return;

    try {
      setLikeLoadingIds((previous) => [
        ...previous,
        blogId,
      ]);

      const response = await fetch(
        `${API}/posts/${blogId}/like`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to like this article."
        );
      }

      setBlogs((previousBlogs) =>
        previousBlogs.map((blog) => {
          if (blog._id !== blogId) return blog;

          const updatedLikes = [...(blog.likes || [])];

          if (data.isLiked) {
            if (
              !updatedLikes.some(
                (id) =>
                  String(
                    typeof id === "string" ? id : id._id
                  ) === currentUserId
              )
            ) {
              updatedLikes.push(currentUserId);
            }
          } else {
            const filteredLikes = updatedLikes.filter(
              (id) =>
                String(
                  typeof id === "string" ? id : id._id
                ) !== currentUserId
            );

            return {
              ...blog,
              likes: filteredLikes,
            };
          }

          return {
            ...blog,
            likes: updatedLikes,
          };
        })
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setLikeLoadingIds((previous) =>
        previous.filter((id) => id !== blogId)
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getReadTime = (content) => {
    const words = (content || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    return Math.max(1, Math.ceil(words / 200));
  };

  const getDraft = () => {
    try {
      return JSON.parse(
        localStorage.getItem("suhaniBlogDraft") || "null"
      );
    } catch {
      return null;
    }
  };

  const draft = getDraft();

  const navigation = [
    { name: "My Feed", icon: HomeIcon },
    { name: "Explore", icon: Compass },
    { name: "Drafts", icon: FileText },
    { name: "Bookmarks", icon: Bookmark },
    { name: "More", icon: MoreHorizontal },
  ];

  const handleNavigation = (name) => {
    setActiveNav(name);

    if (name === "My Feed") {
      setActiveTab("Relevant");
    }

    if (name === "Explore") {
      setExploreTab("Trending");
    }

    if (name === "Drafts") {
      navigate("/write");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const retryFetch = () => {
    window.location.reload();
  };

  // ARTICLE CARD
  const ArticleCard = ({ blog }) => {
    const isSaved = savedPosts.includes(blog._id);

    const commentsCount =
      blog.commentsCount ?? blog.comments?.length ?? 0;

    const isLiked = (blog.likes || []).some(
      (id) =>
        String(
          typeof id === "string" ? id : id._id
        ) === currentUserId
    );

    return (
      <article className="hn-article-card">
        <div className="hn-article-top">
          <div className="hn-author-avatar">
            {(blog.author?.name || "D")
              .charAt(0)
              .toUpperCase()}
          </div>

          <div>
            <strong>
              {blog.author?.name || "Developer"}
            </strong>

            <small>
              @{blog.author?.username || "developer"} ·{" "}
              {formatDate(blog.createdAt)}
            </small>
          </div>

          <button
            className="hn-save-btn"
            onClick={() => toggleSave(blog._id)}
            title={isSaved ? "Remove bookmark" : "Save article"}
          >
            <Bookmark
              size={19}
              fill={isSaved ? "currentColor" : "none"}
            />
          </button>
        </div>

        <h3>{blog.title}</h3>

        <p className="hn-article-excerpt">
          {blog.content}
        </p>

        <div className="hn-article-tags">
          {(blog.tags || []).map((tag) => (
            <button
              key={tag}
              onClick={() => {
                setSearch(tag);
                setActiveNav("Explore");
                setExploreTab("Blogs");
              }}
            >
              #{tag}
            </button>
          ))}
        </div>

        <div className="hn-article-footer">
          <button
            type="button"
            className={`hn-like-btn ${isLiked ? "liked" : ""}`}
            disabled={likeLoadingIds.includes(blog._id)}
            onClick={() => toggleLike(blog._id)}
            title={isLiked ? "Unlike article" : "Like article"}
          >
            <Heart
              size={17}
              fill={isLiked ? "currentColor" : "none"}
              className={isLiked ? "hn-heart-liked" : ""}
            />
            {blog.likes?.length || 0} Likes
          </button>

          <button
            className="hn-comment-link"
            onClick={() => navigate(`/blog/${blog._id}`)}
          >
            <MessageCircle size={15} />
            {commentsCount} Comments
          </button>

          <span>
            <Clock size={15} />
            {getReadTime(blog.content)} min read
          </span>

          <button
            onClick={() => navigate(`/blog/${blog._id}`)}
          >
            Read article <ChevronRight size={15} />
          </button>
        </div>
      </article>
    );
  };

  const renderArticleList = (list, emptyMessage) => {
    if (loading) {
      return (
        <div className="hn-loading">
          Loading articles...
        </div>
      );
    }

    if (error) {
      return (
        <div className="hn-empty">
          {error}
          <button onClick={retryFetch}>
            Try again
          </button>
        </div>
      );
    }

    if (!list.length) {
      return (
        <div className="hn-empty">
          {emptyMessage}
        </div>
      );
    }

    return (
      <div className="hn-article-list">
        {list.map((blog) => (
          <ArticleCard key={blog._id} blog={blog} />
        ))}
      </div>
    );
  };

  return (
    <div className="hn-app">
      {/* NAVBAR */}
      <header className="hn-navbar">
        <div
          className="hn-logo"
          onClick={() => navigate("/home")}
        >
          <span className="hn-logo-icon">
            <Code2 size={21} />
          </span>

          <span>
            Suhani<span className="hn-logo-blue">Blog.</span>
          </span>
        </div>

        <div className="hn-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search tags, people and articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch("")}>
              <X size={16} />
            </button>
          )}

          <span className="hn-search-shortcut">/</span>
        </div>

        <div className="hn-nav-actions">
          <button
            className="hn-write-btn"
            onClick={() => navigate("/write")}
          >
            <PenLine size={16} /> Write
          </button>

          {/* NOTIFICATIONS */}
          <div style={{ position: "relative" }}>
            <button
              className="hn-icon-btn"
              title="Notifications"
              type="button"
              onClick={() => {
                setNotificationOpen((open) => !open);
                fetchNotifications();
              }}
              style={{ position: "relative" }}
            >
              <Bell size={19} />

              {unreadCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-5px",
                    minWidth: "18px",
                    height: "18px",
                    padding: "0 4px",
                    borderRadius: "999px",
                    background: "#ef4444",
                    color: "#fff",
                    fontSize: "11px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px solid white",
                  }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "45px",
                  right: 0,
                  width: "min(360px, calc(100vw - 32px))",
                  maxHeight: "430px",
                  overflowY: "auto",
                  background: "var(--dropdown-bg, #fff)",
                  color: "var(--text-primary, #1e293b)",
                  border: "1px solid var(--border-color, #e2e8f0)",
                  borderRadius: "14px",
                  boxShadow: "0 12px 35px rgba(15, 23, 42, 0.16)",
                  zIndex: 1000,
                }}
              >
                <div
                  style={{
                    padding: "14px 16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "1px solid var(--border-color, #e2e8f0)",
                  }}
                >
                  <strong>Notifications</strong>

                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    disabled={unreadCount === 0}
                    style={{
                      border: 0,
                      background: "transparent",
                      color: unreadCount ? "#2563eb" : "#94a3b8",
                      cursor: unreadCount ? "pointer" : "default",
                      fontSize: "12px",
                    }}
                  >
                    Mark all as read
                  </button>
                </div>

                {notificationLoading && notifications.length === 0 ? (
                  <p style={{ padding: "18px", margin: 0, color: "#64748b" }}>
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <div style={{ padding: "24px 18px", textAlign: "center" }}>
                    <Bell size={25} color="#94a3b8" />
                    <p style={{ margin: "8px 0 0", color: "#64748b" }}>
                      You're all caught up. No notifications yet.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => {
                    const senderName =
                      notification.sender?.name || "Someone";

                    const typeText = {
                      like: "liked your blog",
                      comment: "commented on your blog",
                      follow: "started following you",
                    }[notification.type] || notification.message;

                    return (
                      <button
                        type="button"
                        key={notification._id}
                        onClick={() => handleNotificationClick(notification)}
                        style={{
                          width: "100%",
                          padding: "13px 16px",
                          display: "flex",
                          gap: "11px",
                          alignItems: "flex-start",
                          textAlign: "left",
                          border: 0,
                          borderBottom: "1px solid var(--border-color, #f1f5f9)",
                          background: notification.isRead
                            ? "var(--dropdown-bg, #fff)"
                            : "var(--notification-unread, #eff6ff)",
                          color: "var(--text-primary, #1e293b)",
                          cursor: "pointer",
                        }}
                      >
                        <span
                          style={{
                            width: "34px",
                            height: "34px",
                            flex: "0 0 34px",
                            borderRadius: "50%",
                            display: "grid",
                            placeItems: "center",
                            background: "#dbeafe",
                            color: "#1d4ed8",
                            fontWeight: 700,
                          }}
                        >
                          {senderName.charAt(0).toUpperCase()}
                        </span>

                        <span style={{ display: "block", minWidth: 0 }}>
                          <span style={{ display: "block", fontSize: "13px", lineHeight: 1.45 }}>
                            <strong>{senderName}</strong> {typeText}
                          </span>

                          {notification.post?.title && (
                            <span
                              style={{
                                display: "block",
                                marginTop: "4px",
                                color: "var(--text-muted, #64748b)",
                                fontSize: "12px",
                              }}
                            >
                              {notification.post.title}
                            </span>
                          )}

                          <span
                            style={{
                              display: "block",
                              marginTop: "5px",
                              color: "var(--text-muted, #94a3b8)",
                              fontSize: "11px",
                            }}
                          >
                            {notification.createdAt
                              ? new Date(notification.createdAt).toLocaleString()
                              : ""}
                          </span>
                        </span>

                        {!notification.isRead && (
                          <span
                            style={{
                              width: "8px",
                              height: "8px",
                              flex: "0 0 8px",
                              marginLeft: "auto",
                              marginTop: "5px",
                              borderRadius: "50%",
                              background: "#2563eb",
                            }}
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* DARK / LIGHT THEME TOGGLE */}
          <button
            className="hn-icon-btn"
            type="button"
            onClick={toggleTheme}
            title={
              theme === "light"
                ? "Switch to Dark Mode"
                : "Switch to Light Mode"
            }
            aria-label={
              theme === "light"
                ? "Switch to Dark Mode"
                : "Switch to Light Mode"
            }
          >
            {theme === "light" ? (
              <Moon size={19} />
            ) : (
              <Sun size={19} />
            )}
          </button>

          {/* PROFILE */}
          <div className="hn-profile-wrap">
            <button
              className="hn-user-avatar"
              onClick={() =>
                setProfileMenuOpen((open) => !open)
              }
              title="Profile menu"
            >
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                />
              ) : (
                (user.name || "D")
                  .charAt(0)
                  .toUpperCase()
              )}
            </button>

            {profileMenuOpen && (
              <div className="hn-profile-dropdown">
                <div className="hn-profile-details">
                  <strong>
                    {user.name || "Developer"}
                  </strong>

                  <small>
                    @{user.username || "developer"}
                  </small>
                </div>

                <button
                  onClick={() => navigate("/profile")}
                >
                  <UserRound size={17} /> My Profile
                </button>

                <button
                  onClick={() => navigate("/profile")}
                >
                  <Settings size={17} /> Edit Profile
                </button>

                <button
                  className="hn-dropdown-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={17} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* EXISTING PAGE LAYOUT */}
      <div className="hn-layout">
        {/* LEFT SIDEBAR */}
        <aside className="hn-left-sidebar">
          <div className="hn-side-menu">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.name)}
                  className={`hn-side-link ${
                    activeNav === item.name ? "active" : ""
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <div className="hn-side-divider" />

          <p className="hn-side-label">YOUR SPACE</p>

          <button
            className="hn-side-link"
            onClick={() => navigate("/write")}
          >
            <PenLine size={19} />
            <span>Write an article</span>
          </button>

          <button
            className="hn-side-link"
            onClick={() => navigate("/dashboard")}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className="hn-side-link"
            onClick={() => navigate("/tags")}
          >
            <Hash size={19} />
            <span>Explore Tags</span>
          </button>

          <button
            className={`hn-side-link ${
              activeNav === "Bookmarks" ? "active" : ""
            }`}
            onClick={() => setActiveNav("Bookmarks")}
          >
            <Bookmark size={19} />
            <span>Saved articles</span>
          </button>

          <button
            className="hn-side-link"
            onClick={() => setActiveNav("More")}
          >
            <Users size={19} />
            <span>Developers</span>
          </button>

          <div className="hn-sidebar-promo">
            <div className="hn-promo-icon">
              <TrendingUp size={20} />
            </div>

            <h3>Build your audience</h3>

            <p>
              Share your knowledge and connect with
              developers around the world.
            </p>

            <button onClick={() => navigate("/write")}>
              Start writing <ChevronRight size={15} />
            </button>
          </div>
        </aside>

        {/* CENTER */}
        <main className="hn-main">
          {activeNav === "My Feed" && (
            <>
              <section className="hn-feed-heading">
                <div>
                  <span className="hn-eyebrow">
                    YOUR PERSONALIZED SPACE
                  </span>

                  <h1>My Feed</h1>

                  <p>
                    Discover the latest stories from
                    writers you follow.
                  </p>
                </div>

                <button onClick={() => navigate("/write")}>
                  <PenLine size={16} />
                  Write an article
                </button>
              </section>

              <button
                className="hn-feed-composer"
                onClick={() => navigate("/write")}
              >
                <div className="hn-composer-avatar">
                  {(user.name || "D").charAt(0).toUpperCase()}
                </div>

                <span>
                  What do you want to share with the community?
                </span>

                <PenLine size={18} />
              </button>

              <div className="hn-tabs hn-feed-tabs">
                {["Relevant", "Featured", "Recent"].map((tab) => (
                  <button
                    key={tab}
                    className={activeTab === tab ? "active" : ""}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <section className="hn-section">
                {profileLoading ? (
                  <div className="hn-loading">
                    Loading your feed...
                  </div>
                ) : (
                  renderArticleList(
                    sortedFeed,
                    "Your feed is waiting for stories. Follow some writers in Explore to see their articles here."
                  )
                )}
              </section>
            </>
          )}

          {activeNav === "Explore" && (
            <>
              <section className="hn-explore-hero">
                <span className="hn-eyebrow">
                  SUHANI BLOG COMMUNITY
                </span>

                <h1>Explore Tech Blogs & Tags</h1>

                <p>
                  Discover popular tech blogs, trending
                  topics and connect with developers.
                </p>
              </section>

              <div className="hn-tabs">
                {[
                  "Trending",
                  "Tags",
                  "Blogs",
                  "Blogs You Follow",
                ].map((tab) => (
                  <button
                    key={tab}
                    className={exploreTab === tab ? "active" : ""}
                    onClick={() => setExploreTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {exploreTab === "Trending" && (
                <>
                  <section className="hn-section">
                    <div className="hn-section-heading">
                      <div>
                        <h2>Trending Tags</h2>
                        <p>
                          Topics developers are writing about
                        </p>
                      </div>

                      <button onClick={() => setExploreTab("Tags")}>
                        See all tags <ChevronRight size={15} />
                      </button>
                    </div>

                    {loading ? (
                      <div className="hn-loading">
                        Loading tags...
                      </div>
                    ) : trendingTags.length ? (
                      <div className="hn-tag-grid">
                        {trendingTags.map((tag, index) => (
                          <button
                            className="hn-tag-card"
                            key={tag.name}
                            onClick={() => {
                              setSearch(tag.name);
                              setExploreTab("Blogs");
                            }}
                          >
                            <span
                              className={`hn-tag-icon tag-color-${index % 4}`}
                            >
                              {tag.name.toLowerCase().includes("react") ? (
                                <Code2 size={24} />
                              ) : (
                                <Hash size={23} />
                              )}
                            </span>

                            <span className="hn-tag-info">
                              <strong>#{tag.name}</strong>
                              <small>{tag.count} articles</small>
                            </span>

                            <ChevronRight size={18} />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="hn-empty">
                        No tags yet. Publish an article with
                        tags to see them here.
                      </div>
                    )}
                  </section>

                  <section className="hn-section">
                    <div className="hn-section-heading">
                      <div>
                        <h2>Trending Writers</h2>
                        <p>
                          Meet writers sharing knowledge
                        </p>
                      </div>
                    </div>

                    {authors.length ? (
                      authors.map((author, index) => (
                        <div
                          className="hn-author-card"
                          key={author._id}
                        >
                          <span className="hn-author-rank">
                            #{index + 1}
                          </span>

                          <div className="hn-author-avatar">
                            {(author.name || "D")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="hn-author-details">
                            <strong>{author.name}</strong>
                            <small>
                              @{author.username || "developer"}
                            </small>
                            <p>
                              Writing and sharing tech knowledge
                            </p>
                          </div>

                          {author._id !== currentUserId && (
                            <button
                              className={
                                followedAuthors.includes(author._id)
                                  ? "following"
                                  : ""
                              }
                              disabled={followLoadingId === author._id}
                              onClick={() => toggleFollow(author._id)}
                            >
                              {followLoadingId === author._id
                                ? "Please wait..."
                                : followedAuthors.includes(author._id)
                                ? "✓ Following"
                                : (
                                    <>
                                      <Plus size={15} />
                                      Follow
                                    </>
                                  )}
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="hn-empty">
                        Authors will appear here after articles
                        are published.
                      </div>
                    )}
                  </section>
                </>
              )}

              {exploreTab === "Tags" && (
                <section className="hn-section">
                  <div className="hn-section-heading">
                    <div>
                      <h2>Explore All Tags</h2>
                      <p>
                        Choose a topic to discover related articles
                      </p>
                    </div>
                  </div>

                  <div className="hn-tag-grid">
                    {tagList.map((tag, index) => (
                      <button
                        className="hn-tag-card"
                        key={tag.name}
                        onClick={() => {
                          setSearch(tag.name);
                          setExploreTab("Blogs");
                        }}
                      >
                        <span
                          className={`hn-tag-icon tag-color-${index % 4}`}
                        >
                          <Hash size={23} />
                        </span>

                        <span className="hn-tag-info">
                          <strong>#{tag.name}</strong>
                          <small>{tag.count} articles</small>
                        </span>

                        <ChevronRight size={18} />
                      </button>
                    ))}
                  </div>

                  {!tagList.length && (
                    <div className="hn-empty">
                      No tags available yet.
                    </div>
                  )}
                </section>
              )}

              {exploreTab === "Blogs" && (
                <section className="hn-section">
                  <div className="hn-section-heading">
                    <div>
                      <h2>Latest Tech Articles</h2>
                      <p>
                        Ideas and tutorials from the community
                      </p>
                    </div>
                  </div>

                  {renderArticleList(
                    searchedBlogs,
                    "No articles found. Try another search."
                  )}
                </section>
              )}

              {exploreTab === "Blogs You Follow" && (
                <section className="hn-section">
                  <div className="hn-section-heading">
                    <div>
                      <h2>Blogs You Follow</h2>
                      <p>
                        Articles from writers you follow
                      </p>
                    </div>
                  </div>

                  {renderArticleList(
                    searchedBlogs.filter((blog) =>
                      followedAuthors.includes(blog.author?._id)
                    ),
                    "You are not following any writers yet. Find writers in the Trending tab."
                  )}
                </section>
              )}
            </>
          )}

          {activeNav === "Bookmarks" && (
            <section className="hn-section hn-standalone-section">
              <div className="hn-feed-heading">
                <div>
                  <span className="hn-eyebrow">YOUR LIBRARY</span>
                  <h1>Saved Articles</h1>
                  <p>
                    Your bookmarked articles in one place.
                  </p>
                </div>
              </div>

              {renderArticleList(
                searchedBlogs.filter((blog) =>
                  savedPosts.includes(blog._id)
                ),
                "You haven't saved any articles yet."
              )}
            </section>
          )}

          {activeNav === "More" && (
            <section className="hn-section hn-standalone-section">
              <div className="hn-feed-heading">
                <div>
                  <span className="hn-eyebrow">
                    SUHANI BLOG COMMUNITY
                  </span>
                  <h1>Developers</h1>
                  <p>
                    Discover and follow writers in the community.
                  </p>
                </div>
              </div>

              {authors.map((author) => (
                <div
                  className="hn-author-card"
                  key={author._id}
                >
                  <div className="hn-author-avatar">
                    {(author.name || "D")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="hn-author-details">
                    <strong>{author.name}</strong>
                    <small>
                      @{author.username || "developer"}
                    </small>
                  </div>

                  {author._id !== currentUserId && (
                    <button
                      className={
                        followedAuthors.includes(author._id)
                          ? "following"
                          : ""
                      }
                      disabled={followLoadingId === author._id}
                      onClick={() => toggleFollow(author._id)}
                    >
                      {followedAuthors.includes(author._id)
                        ? "✓ Following"
                        : (
                            <>
                              <Plus size={15} />
                              Follow
                            </>
                          )}
                    </button>
                  )}
                </div>
              ))}

              {!authors.length && (
                <div className="hn-empty">
                  No writers found yet.
                </div>
              )}
            </section>
          )}
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hn-right-sidebar">
          <section className="hn-right-section">
            <div className="hn-right-heading">
              <h3>Blog Stats</h3>
              <button onClick={() => setActiveNav("Explore")}>
                Explore
              </button>
            </div>

            <div className="hn-stat-tabs">
              <span className="selected">Overview</span>
              <span>Articles</span>
            </div>

            <div className="hn-stats-card">
              <div className="hn-stat-number">
                <strong>{blogs.length}</strong>
                <span>Published articles</span>
              </div>

              <div className="hn-stat-number">
                <strong>{tagList.length}</strong>
                <span>Topics covered</span>
              </div>

              <div className="hn-stat-number">
                <strong>{authors.length}</strong>
                <span>Writers</span>
              </div>

              <div className="hn-stat-number">
                <strong>{followedAuthors.length}</strong>
                <span>Following</span>
              </div>
            </div>
          </section>

          <section className="hn-right-section">
            <div className="hn-right-heading">
              <h3>Drafts</h3>
              <button onClick={() => navigate("/write")}>
                Open
              </button>
            </div>

            {draft ? (
              <div className="hn-draft-card">
                <span className="hn-draft-label">
                  UNPUBLISHED
                </span>

                <strong>
                  {draft.title || "Untitled article"}
                </strong>

                <small>Saved draft</small>

                <button onClick={() => navigate("/write")}>
                  Continue editing
                </button>
              </div>
            ) : (
              <div className="hn-no-draft">
                <FileText size={24} />
                <p>You don't have any drafts yet.</p>
                <button onClick={() => navigate("/write")}>
                  Create a draft
                </button>
              </div>
            )}
          </section>

          <section className="hn-right-section">
            <div className="hn-right-heading">
              <h3>Trending Articles</h3>

              <button
                onClick={() => {
                  setActiveNav("Explore");
                  setExploreTab("Blogs");
                }}
              >
                Explore
              </button>
            </div>

            {blogs.slice(0, 3).map((blog, index) => (
              <button
                className="hn-trending-article"
                key={blog._id}
                onClick={() => navigate(`/blog/${blog._id}`)}
              >
                <span>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <strong>{blog.title}</strong>
              </button>
            ))}

            {!blogs.length && !loading && (
              <p className="hn-muted">
                No published articles yet.
              </p>
            )}
          </section>

          <div className="hn-right-footer">
            About · Guidelines · Privacy · Terms
            <p>© 2026 Suhani Blog</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Home;
