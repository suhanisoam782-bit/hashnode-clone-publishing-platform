
import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Write from "./pages/Write";
import BlogDetails from "./pages/BlogDetails";
import Profile from "./pages/Profile";
import Tags from "./pages/Tags";
import TagDetails from "./pages/TagDetails";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

// PROTECTED ROUTE
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-4 text-sm font-medium text-slate-600">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  return isAuthenticated
    ? children
    : <Navigate to="/" replace />;
}

// APPLICATION ROUTES
function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-semibold text-indigo-600">
          Loading Suhani Blog...
        </p>
      </div>
    );
  }

  return (
    <Routes>
      {/* LOGIN PAGE */}
      <Route
        path="/"
        element={
          isAuthenticated
            ? <Navigate to="/home" replace />
            : <Login />
        }
      />

      {/* HOME PAGE */}
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      {/* TAGS PAGE */}
      <Route
        path="/tags"
        element={
          <ProtectedRoute>
            <Tags />
          </ProtectedRoute>
        }
      />

      {/* TAG DETAILS PAGE */}
      <Route
        path="/tags/:slug"
        element={
          <ProtectedRoute>
            <TagDetails />
          </ProtectedRoute>
        }
      />

      {/* WRITE ARTICLE PAGE */}
      <Route
        path="/write"
        element={
          <ProtectedRoute>
            <Write />
          </ProtectedRoute>
        }
      />

      {/* BLOG DETAILS PAGE */}
      <Route
        path="/blog/:id"
        element={
          <ProtectedRoute>
            <BlogDetails />
          </ProtectedRoute>
        }
      />

      {/* EDIT PROFILE PAGE */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* DASHBOARD PAGE */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* INVALID ROUTES */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
