import type { HttpMethod, RequestTab } from "./types";

export const HTTP_METHODS: HttpMethod[] = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
];


export const REQUEST_TABS: {
  id: RequestTab;
  label: string;
}[] = [
  {
    id: "params",
    label: "Params",
  },
  {
    id: "headers",
    label: "Headers",
  },
  {
    id: "body",
    label: "Body",
  },
  {
    id: "auth",
    label: "Auth",
  },
];