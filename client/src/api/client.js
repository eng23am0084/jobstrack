async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({
    success: false,
    message: "The server returned an invalid response",
  }));
  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.details = data.details || [];
    throw error;
  }
  return data;
}

export const applicationApi = {
  list(params) {
    return request(`/api/applications?${new URLSearchParams(params)}`);
  },
  stats() {
    return request("/api/applications/stats");
  },
  create(body) {
    return request("/api/applications", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  update(id, body) {
    return request(`/api/applications/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  delete(id) {
    return request(`/api/applications/${id}`, { method: "DELETE" });
  },
};
