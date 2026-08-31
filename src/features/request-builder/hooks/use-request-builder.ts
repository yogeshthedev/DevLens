import { useReducer } from "react";

import { initialRequest, requestReducer } from "../reducer";

import type { HttpMethod } from "../types";

export function useRequestBuilder() {
  const [request, dispatch] = useReducer(requestReducer, initialRequest);

  function setMethod(method: HttpMethod) {
    dispatch({
      type: "SET_METHOD",
      method,
    });
  }

  function setUrl(url: string) {
    dispatch({
      type: "SET_URL",
      url,
    });
  }

  function setBody(body: string) {
    dispatch({
      type: "SET_BODY",
      body,
    });
  }

  function addParam() {
    dispatch({
      type: "ADD_PARAM",
    });
  }

  function updateParam(id: string, field: "key" | "value", value: string) {
    dispatch({
      type: "UPDATE_PARAM",
      id,
      field,
      value,
    });
  }

  function removeParam(id: string) {
    dispatch({
      type: "REMOVE_PARAM",
      id,
    });
  }

  function toggleParam(id: string) {
    dispatch({
      type: "TOGGLE_PARAM",
      id,
    });
  }

  function addHeader() {
    dispatch({
      type: "ADD_HEADER",
    });
  }

  function updateHeader(id: string, field: "key" | "value", value: string) {
    dispatch({
      type: "UPDATE_HEADER",
      id,
      field,
      value,
    });
  }

  function removeHeader(id: string) {
    dispatch({
      type: "REMOVE_HEADER",
      id,
    });
  }

  function toggleHeader(id: string) {
    dispatch({
      type: "TOGGLE_HEADER",
      id,
    });
  }

  function reset() {
    dispatch({
      type: "RESET",
    });
  }

  return {
    request,
    setMethod,
    setUrl,
    setBody,
    addParam,
    updateParam,
    removeParam,
    toggleParam,
    addHeader,
    updateHeader,
    removeHeader,
    toggleHeader,
    reset,
  };
}
