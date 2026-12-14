
import apiClient, {
  getApiError,
  TOKEN_KEY,
} from "./apiClient";

const AUTH_URL = "/api/v1/auth";
const PROFILE_URL = "/api/v1/profile";

// NORMALIZE USER

function normalizeUser(user) {
  const profile = user.profile || {};

  return {
    id: user.user_id,
    email: user.email,
    isActive: user.is_active,

    name: profile.full_name || "",
    college: profile.college_name || "",
    department: profile.branch || "",
    degree: profile.degree || "",
    semester: profile.current_semester || 1,
    graduationYear: profile.graduation_year || "",
    profileId: profile.profile_id,
  };
}

// SAVE AUTHENTICATION

function saveAuthentication(data) {
  if (!data.access_token || !data.user) {
    throw new Error("Invalid authentication response.");
  }

  sessionStorage.removeItem(TOKEN_KEY);

  localStorage.setItem(
    TOKEN_KEY,
    data.access_token
  );

  return normalizeUser(data.user);
}

// CHECK TOKEN

export function hasStoredToken() {
  return Boolean(
    localStorage.getItem(TOKEN_KEY)
  );
}

// LOGIN

export async function loginUser(credentials) {
  try {
    const response = await apiClient.post(
      `${AUTH_URL}/login`,
      {
        email: credentials.email.trim(),
        password: credentials.password,
      }
    );

    return saveAuthentication(response.data);

  } catch (error) {
    throw new Error(getApiError(error));
  }
}

// REGISTER

export async function registerUser(form) {
  try {
    const response = await apiClient.post(
      `${AUTH_URL}/register`,
      {
        email: form.email.trim(),
        password: form.password,
        full_name: form.name.trim(),
        college_name: form.college.trim(),
        degree: form.degree.trim(),
        branch: form.department.trim(),
        current_semester: Number(form.semester),
        graduation_year: Number(form.graduationYear),
      }
    );

    return saveAuthentication(response.data);

  } catch (error) {
    throw new Error(getApiError(error));
  }
}

// GET CURRENT USER

export async function getCurrentUser() {
  try {
    const response = await apiClient.get(
      `${AUTH_URL}/me`
    );

    return normalizeUser(response.data);

  } catch (error) {
    throw new Error(getApiError(error));
  }
}

// UPDATE PROFILE

export async function updateUserProfile(form) {
  try {
    await apiClient.patch(PROFILE_URL, {
      full_name: form.name.trim(),
      college_name: form.college.trim(),
      degree: form.degree.trim(),
      branch: form.department.trim(),
      current_semester: Number(form.semester),
      graduation_year: Number(form.graduationYear),
    });

    return await getCurrentUser();

  } catch (error) {
    throw new Error(getApiError(error));
  }
}

// LOGOUT

export async function logoutUser() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("student-ai-os-session");
}
