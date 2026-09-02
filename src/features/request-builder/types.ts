export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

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

export type FormDataItem = {
  id: string;
  key: string;
  value: string;
  type: "text" | "file";
  enabled: boolean;
};

export type UrlEncodedItem = {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
};

export type RequestBody =
  | {
      type: "none";
    }
  | {
      type: "json";
      content: string;
    }
  | {
      type: "text";
      content: string;
    }
  | {
      type: "xml";
      content: string;
    }
  | {
      type: "form-data";
      items: FormDataItem[];
    }
  | {
      type: "x-www-form-urlencoded";
      items: UrlEncodedItem[];
    };

export type AuthConfig =
  | {
      type: "none";
    }
  | {
      type: "bearer";
      token: string;
    }
  | {
      type: "basic";
      username: string;
      password: string;
    }
  | {
      type: "api-key";
      key: string;
      value: string;
      location: "header" | "query";
    };

export type HttpRequest = {
  method: HttpMethod;
  url: string;
  params: QueryParam[];
  headers: RequestHeader[];
  body: RequestBody;
  auth: AuthConfig;
};

export type RequestStatus = "idle" | "loading" | "success" | "error";

export type RequestResponse = {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  duration: number;
  size: number;
  contentType?: string;
};

export type KeyValueField = "key" | "value";

export type RequestTab = "params" | "headers" | "body" | "auth";

export type RequestExecutionState =
  | {
      status: "idle";
      response: null;
      error: null;
    }
  | {
      status: "loading";
      response: null;
      error: null;
    }
  | {
      status: "success";
      response: RequestResponse;
      error: null;
    }
  | {
      status: "error";
      response: null;
      error: string;
    };
