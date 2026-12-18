// Reads a fetch response and throws the server's message on errors, so a
// rejected form (400) is never added to the list as if it were an item.
export const parseResponse = async (res) => {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message || `Request failed (${res.status})`);
  return body;
};
