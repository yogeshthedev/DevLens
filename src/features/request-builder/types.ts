export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryParam = {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
};

export type RequestHeader = {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
};

export type HttpRequest = {
  method: HttpMethod;
  url: string;
  params: QueryParam[];
  headers: RequestHeader[];
  body: string;
};

export type RequestStatus = "idle" | "loading" | "success" | "error";

export type HttpResponse = {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  duration: number;
  size: number;
};


export type RequestTab =
  | "params"
  | "headers"
  | "body"
  | "auth";