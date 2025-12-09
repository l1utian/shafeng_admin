declare module "js-storage" {
  type StorageAdapter = {
    get: (
      key: string | string[],
      ...path: (string | string[])[]
    ) => unknown;
    set: (
      key: string | Record<string, unknown>,
      value?: unknown,
      ...path: (string | Record<string, unknown> | unknown)[]
    ) => void;
    remove: (key: string | string[], ...path: (string | string[])[]) => void;
    removeAll: (resetNamespaces?: boolean) => void;
    isEmpty?: (key?: string | string[], ...path: (string | string[])[]) => boolean;
    isSet?: (key?: string | string[], ...path: (string | string[])[]) => boolean;
    keys?: (key?: string | string[], ...path: (string | string[])[]) => string[];
  };

  type NamespaceStorage = {
    localStorage: StorageAdapter;
    sessionStorage: StorageAdapter;
    cookieStorage?: StorageAdapter;
  };

  interface StoragesStatic {
    localStorage: StorageAdapter;
    sessionStorage: StorageAdapter;
    namespaceStorages: Record<string, NamespaceStorage>;
    initNamespaceStorage: (namespace: string) => NamespaceStorage;
    removeAllStorages: (resetNamespaces?: boolean) => void;
    alwaysUseJsonInStorage: (useJson?: boolean) => void;
  }

  const Storages: StoragesStatic;
  export default Storages;
}
