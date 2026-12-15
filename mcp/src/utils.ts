export type HTTPRequestType = "GET" | "POST" | "DELETE" | "PUT";

export const authRequest = (
  httpReq: HTTPRequestType,
  token: string,
  reqBody?: unknown,
) => {
  return {
    method: httpReq,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(reqBody),
  };
};
