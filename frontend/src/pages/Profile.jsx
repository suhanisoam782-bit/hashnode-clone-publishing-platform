
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  AtSign,
  Mail,
  FileText,
  Image,
  Save,
  LoaderCircle,
} from "lucide-react";

function Profile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
    profileImage: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("suhaniBlogToken");

  // FETCH CURRENT USER PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/users/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load profile");
        }

        setFormData({
          name: data.user.name || "",
          username: data.user.username || "",
          email: data.user.email || "",
          bio: data.user.bio || "",
          profileImage: data.user.profileImage || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchProfile();
    } else {
      setError("Please login again.");
      setLoading(false);
    }
  }, [token]);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  // UPDATE PROFILE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/users/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: formData.name,
            username: formData.username,
            bio: formData.bio,
            profileImage: formData.profileImage,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Profile update failed");
      }

      // UPDATE LOCAL STORAGE USER
      const oldUser = JSON.parse(
        localStorage.getItem("suhaniBlogDemoUser") || "{}"
      );

      const updatedUser = {
        ...oldUser,
        ...data.user,
      };

      localStorage.setItem(
        "suhaniBlogDemoUser",
        JSON.stringify(updatedUser)
      );

      setFormData({
        name: data.user.name || "",
        username: data.user.username || "",
        email: data.user.email || "",
        bio: data.user.bio || "",
        profileImage: data.user.profileImage || "",
      });

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoaderCircle className="animate-spin text-violet-600" size={35} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">

      <div className="max-w-3xl mx-auto">

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate("/home")}
          className="flex items-center gap-2 text-slate-600 hover:text-violet-600 mb-8"
        >
          <ArrowLeft size={19} />
          Back to Home
        </button>

        {/* PAGE HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Edit Profile
          </h1>

          <p className="text-slate-500 mt-2">
            Manage your personal information and developer profile.
          </p>
        </div>

        {/* PROFILE CARD */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">

          {/* PROFILE AVATAR */}
          <div className="flex items-center gap-4 mb-8">

            {formData.profileImage ? (
              <img
                src={formData.profileImage}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover border-4 border-violet-100"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-3xl font-bold">
                {(formData.name || "U").charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <h2 className="font-semibold text-lg text-slate-900">
                {formData.name}
              </h2>

              <p className="text-slate-500 text-sm">
                @{formData.username}
              </p>
            </div>

          </div>

          {/* SUCCESS MESSAGE */}
          {message && (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 mb-5 text-sm">
              {message}
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-3 mb-5 text-sm">
              {error}
            </div>
          )}

          {/* PROFILE FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* NAME */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Full Name
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            {/* USERNAME */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Username
              </label>

              <div className="relative">
                <AtSign
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  placeholder="Enter username"
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-slate-500 cursor-not-allowed"
                />
              </div>

              <p className="text-xs text-slate-400 mt-1">
                Email address cannot be changed here.
              </p>
            </div>

            {/* BIO */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Bio
              </label>

              <div className="relative">
                <FileText
                  size={18}
                  className="absolute left-3 top-4 text-slate-400"
                />

                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  maxLength={200}
                  rows={4}
                  className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 outline-none resize-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  placeholder="Write something about yourself..."
                />
              </div>

              <p className="text-xs text-slate-400 text-right mt-1">
                {formData.bio.length}/200 characters
              </p>
            </div>

            {/* PROFILE IMAGE URL */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Profile Image URL
              </label>

              <div className="relative">
                <Image
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type="url"
                  name="profileImage"
                  value={formData.profileImage}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <p className="text-xs text-slate-400 mt-1">
                Paste an image URL to update your profile picture.
              </p>
            </div>

            {/* SAVE BUTTON */}
            <div className="pt-4 border-t border-slate-100">

              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-semibold px-7 py-3 rounded-xl transition"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>

            </div>

          </form>

        </div>

      </div>
    </div>
  );
}

export default Profile;
