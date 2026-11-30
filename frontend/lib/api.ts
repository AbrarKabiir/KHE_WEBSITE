"use client";
import { useCallback, useEffect, useState } from "react";
export type Unit = {
  building: string;
  flat: string;
  floor: number;
  portion: "LEFT" | "RIGHT";
  side: "LEFT" | "RIGHT";
  kind: "RESIDENTIAL" | "OFFICE";
};
export type Vacancy = {
  building: string;
  flat: string | null;
  floor: number;
  portion: "LEFT" | "RIGHT";
  side: string | null;
  verifiedOn: string;
  expiresOn: string;
};
export type Post = {
  id: number;
  type: "NOTICE" | "EVENT";
  title: string;
  description: string;
  category: string;
  published: boolean;
  publicVisible: boolean;
  publishAt: string;
  expiresAt: string | null;
  startsAt: string | null;
  endsAt: string | null;
  location: string | null;
  pinned: boolean;
  priority: "NORMAL" | "IMPORTANT" | "EMERGENCY";
  hasPdf: boolean;
  rsvpEnabled: boolean;
  attending?: boolean;
  rsvpCount?: number;
  albumId: number | null;
};
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch("/api" + path, {
    cache: "no-store",
    credentials: "same-origin",
    ...init,
  });
  if (!res.ok) {
    let detail = "";
    try {
      const error = await res.json();
      detail = error.detail || error.message || "";
    } catch {}
    throw new ApiError(
      res.status,
      res.status >= 500
        ? "The society service is temporarily unavailable."
        : detail ||
            (
              {
                401: "Sign-in is required. Check your phone number and password.",
                403: "Access was denied. Refresh and try again.",
                409: "The record changed or is already in use.",
                400: "Check the details and try again.",
              } as Record<number, string>
            )[res.status] ||
            "The request could not be completed.",
    );
  }
  if (res.status === 204 || res.headers.get("content-length") === "0")
    return undefined as T;
  const body = await res.text();
  return body ? (JSON.parse(body) as T) : (undefined as T);
}
export async function change(
  path: string,
  data?: object | URLSearchParams,
  method = "POST",
) {
  const csrf = await api<{ headerName: string; token: string }>("/csrf");
  const headers: Record<string, string> = { [csrf.headerName]: csrf.token };
  let body: BodyInit | undefined;
  if (data instanceof URLSearchParams || data instanceof FormData) {
    body = data;
  } else if (data) {
    body = JSON.stringify(data);
    headers["Content-Type"] = "application/json";
  }
  return api(path, { method, headers, body });
}
export function useResource<T>(path: string | null) {
  const [state, set] = useState<{
    data: T | null;
    error: string;
    loading: boolean;
  }>({ data: null, error: "", loading: !!path });
  const [version, update] = useState(0);
  const reload = useCallback(() => update((i) => i + 1), []);
  useEffect(() => {
    if (!path) {
      set({ data: null, error: "", loading: false });
      return;
    }
    const abort = new AbortController();
    set({ data: null, error: "", loading: true });
    api<T>(path, { signal: abort.signal })
      .then((data) => {
        if (!abort.signal.aborted) set({ data, error: "", loading: false });
      })
      .catch((e: Error) => {
        if (!abort.signal.aborted)
          set({ data: null, error: e.message, loading: false });
      });
    return () => abort.abort();
  }, [path, version]);
  return { ...state, reload };
}
export const titles = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
export const unitName = (u: Unit) =>
  "Flat " +
  u.flat +
  " · Floor " +
  u.floor +
  " · " +
  titles(u.portion) +
  " portion · " +
  u.side.toLowerCase() +
  " of stairs";
export function dateLabel(value: string, withTime = false) {
  const input = value.length === 10 ? value + "T12:00:00+06:00" : value;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(input));
}
