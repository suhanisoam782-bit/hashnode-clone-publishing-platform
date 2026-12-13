
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

const API_URL = "http://localhost:5000/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verify existing login session
  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem("suhaniBlogToken");

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
console.log("ME API RESPONSE:", data);
        if (!response.ok) {
          throw new Error(data.message || "Session expired");
        }

        setUser(data.user);

        localStorage.setItem(
          "suhaniBlogDemoUser",
          JSON.stringify(data.user)
        );
      } catch (error) {
        console.error("Authentication error:", error);

        localStorage.removeItem("suhaniBlogToken");
        localStorage.removeItem("suhaniBlogDemoUser");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Save login/register response
  const setAuth = (data) => {
    localStorage.setItem("suhaniBlogToken", data.token);
    localStorage.setItem(
      "suhaniBlogDemoUser",
      JSON.stringify(data.user)
    );

    setUser(data.user);
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem("suhaniBlogToken");
    localStorage.removeItem("suhaniBlogDemoUser");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        setAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {
  return useContext(AuthContext);
}
