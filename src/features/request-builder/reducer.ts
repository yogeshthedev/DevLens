import type { AuthConfig, HttpRequest, RequestBody } from "./types";

export const initialRequest: HttpRequest = {
  method: "GET",
  url: "",
  params: [],
  headers: [],
  body: {
    type: "none",
  },
  auth: {
    type: "none",
  },
};

export type RequestAction =
  | {
      type: "SET_METHOD";
      method: HttpRequest["method"];
    }
  | {
      type: "SET_AUTH";
      auth: AuthConfig;
    }
  | {
      type: "SET_URL";
      url: string;
    }
  | {
      type: "SET_BODY";
      body: RequestBody;
    }
  | {
      type: "ADD_PARAM";
    }
  | {
      type: "UPDATE_PARAM";
      id: string;
      field: "key" | "value";
      value: string;
    }
  | {
      type: "REMOVE_PARAM";
      id: string;
    }
  | {
      type: "TOGGLE_PARAM";
      id: string;
    }
  | {
      type: "ADD_HEADER";
    }
  | {
      type: "UPDATE_HEADER";
      id: string;
      field: "key" | "value";
      value: string;
    }
  | {
      type: "REMOVE_HEADER";
      id: string;
    }
  | {
      type: "TOGGLE_HEADER";
      id: string;
    }
  | {
      type: "RESET";
    };

export function requestReducer(
  state: HttpRequest,
  action: RequestAction,
): HttpRequest {
  switch (action.type) {
    case "SET_METHOD":
      return {
        ...state,
        method: action.method,
      };

    case "SET_AUTH":
      return {
        ...state,
        auth: action.auth,
      };

    case "SET_URL":
      return {
        ...state,
        url: action.url,
      };

    case "SET_BODY":
      return {
        ...state,
        body: action.body,
      };

    case "ADD_PARAM":
      return {
        ...state,
        params: [
          ...state.params,
          {
            id: crypto.randomUUID(),
            key: "",
            value: "",
            enabled: true,
          },
        ],
      };

    case "UPDATE_PARAM":
      return {
        ...state,
        params: state.params.map((param) =>
          param.id === action.id
            ? {
                ...param,
                [action.field]: action.value,
              }
            : param,
        ),
      };

    case "REMOVE_PARAM":
      return {
        ...state,
        params: state.params.filter((param) => param.id !== action.id),
      };

    case "TOGGLE_PARAM":
      return {
        ...state,
        params: state.params.map((param) =>
          param.id === action.id
            ? {
                ...param,
                enabled: !param.enabled,
              }
            : param,
        ),
      };

    case "ADD_HEADER":
      return {
        ...state,
        headers: [
          ...state.headers,
          {
            id: crypto.randomUUID(),
            key: "",
            value: "",
            enabled: true,
          },
        ],
      };

    case "UPDATE_HEADER":
      return {
        ...state,
        headers: state.headers.map((header) =>
          header.id === action.id
            ? {
                ...header,
                [action.field]: action.value,
              }
            : header,
        ),
      };

    case "REMOVE_HEADER":
      return {
        ...state,
        headers: state.headers.filter((header) => header.id !== action.id),
      };

    case "TOGGLE_HEADER":
      return {
        ...state,
        headers: state.headers.map((header) =>
          header.id === action.id
            ? {
                ...header,
                enabled: !header.enabled,
              }
            : header,
        ),
      };

    case "RESET":
      return initialRequest;

    default:
      return assertNever(action);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
}
