// services/auth.js

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

// Helper para obtener el token almacenado
const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

// Helper para guardar el token
const setToken = (token) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
  }
};

// Helper para eliminar el token
const removeToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
  }
};

// ============================
// 📌 REGISTRO
// ============================
export const registro = async (email, password, nombre) => {
  const res = await fetch(`${API_URL}/auth/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, nombre }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || "Error en el registro");
  }

  return data;
};

// ============================
// 📌 LOGIN
// ============================
export const login = async (email, password) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || "Credenciales inválidas");
  }

  // Guardar el token de sesión
  if (data.session?.access_token) {
    setToken(data.session.access_token);
  }

  return data;
};

// ============================
// 📌 LOGOUT
// ============================
export const logout = async () => {
  const token = getToken();

  try {
    const res = await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      console.warn("Logout warning:", data.error);
    }
  } catch (error) {
    console.warn("Error en logout:", error);
  } finally {
    // Siempre eliminar el token local
    removeToken();
  }
};

// ============================
// 📌 OBTENER PERFIL
// ============================
export const getProfile = async () => {
  const token = getToken();

  if (!token) {
    throw new Error("No hay sesión activa");
  }

  const res = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    // Si el token es inválido, limpiar storage
    if (res.status === 401) {
      removeToken();
    }
    throw new Error(data.error || "Error obteniendo perfil");
  }

  return data.usuario;
};

// ============================
// 📌 VERIFICAR SI HAY SESIÓN
// ============================
export const isAuthenticated = () => {
  return !!getToken();
};

// ============================
// 📌 OBTENER TOKEN ACTUAL
// ============================
export { getToken };