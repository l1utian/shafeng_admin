'use client';

import { useCallback, useEffect, useRef, useState } from "react";

type UseFetchOptions<TData> = {
  /**
   * 是否在初始化时自动请求，默认 true
   */
  immediate?: boolean;
  /**
   * 额外依赖，用于控制何时重新发起请求
   */
  deps?: ReadonlyArray<unknown>;
  /**
   * 自定义解析函数，默认按 content-type 自动解析
   */
  parse?: (response: Response) => Promise<TData>;
  /**
   * 是否在请求失败时抛出错误，默认不抛出
   */
  throwOnError?: boolean;
};

type UseFetchResult<TData> = {
  data: TData | null;
  error: string | null;
  loading: boolean;
  status: number | null;
  refetch: (overrideInit?: RequestInit) => Promise<TData | null>;
  abort: () => void;
};

const defaultParse = async <TData,>(response: Response): Promise<TData> => {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as TData;
  }
  return (await response.text()) as unknown as TData;
};

const extractErrorMessage = async (response: Response) => {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = (await response.json()) as Record<string, unknown>;
    const message = body.message ?? body.error;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  const text = (await response.text()).trim();
  return text || `请求失败，状态码 ${response.status}`;
};

export function useFetch<TData = unknown>(
  input: RequestInfo | URL | null,
  init?: RequestInit,
  options?: UseFetchOptions<TData>
): UseFetchResult<TData> {
  const {
    immediate = true,
    deps = [],
    parse = defaultParse,
    throwOnError = false,
  } = options ?? {};
  const [data, setData] = useState<TData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const initRef = useRef<RequestInit | undefined>(init);

  useEffect(() => {
    initRef.current = init;
  }, [init]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const refetch = useCallback(
    async (overrideInit?: RequestInit) => {
      if (!input) return null;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setError(null);
      setStatus(null);

      const mergedInit: RequestInit = {
        cache: "no-store",
        ...initRef.current,
        ...overrideInit,
        signal: controller.signal,
      };

      try {
        const response = await fetch(input, mergedInit);
        setStatus(response.status);

        if (!response.ok) {
          const message = await extractErrorMessage(response);
          throw new Error(message);
        }

        const parsed = await parse(response);
        setData(parsed);
        return parsed;
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          return null;
        }
        const message = err instanceof Error ? err.message : "请求失败";
        setError(message);
        if (throwOnError) {
          throw err instanceof Error ? err : new Error(message);
        }
        return null;
      } finally {
        setLoading(false);
      }
    },
    [input, parse, throwOnError]
  );

  useEffect(() => {
    if (!immediate || !input) return;
    refetch();
  }, [immediate, input, refetch, ...deps]);

  const abort = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  return { data, error, loading, status, refetch, abort };
}
