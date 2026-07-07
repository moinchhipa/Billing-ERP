import Cookies from "js-cookie";

const apiFetch = async (url, options = {}) => {
  const accessToken = Cookies.get("accessToken");
  const refreshToken = Cookies.get("refreshToken");

  const defaultHeaders = {
    "Content-Type": "application/json",
    Authorization: accessToken
      ? `Bearer ${accessToken}`
      : "",
    "refresh-token": refreshToken || "",
  };

  const response = await fetch(`/origin${url}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  return response;
};

export default apiFetch;