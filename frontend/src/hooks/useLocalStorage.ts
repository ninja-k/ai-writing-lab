/**
 * 本地存储Hook
 * 
 * 提供本地存储的读写功能，支持类型安全和错误处理。
 * 自动处理JSON序列化和反序列化。
 * 
 * @example
 * ```tsx
 * const [user, setUser] = useLocalStorage<User>('user', null);
 * 
 * // 读取
 * console.log(user);
 * 
 * // 写入
 * setUser({ id: 1, name: 'John' });
 * ```
 */
import { useState, useEffect, useCallback } from 'react';

/**
 * 本地存储Hook的返回值类型
 */
interface UseLocalStorageReturn<T> {
  /** 当前存储的值 */
  value: T;

  /** 设置新值的函数 */
  setValue: (value: T | ((prev: T) => T)) => void;

  /** 移除存储项的函数 */
  removeValue: () => void;

  /** 是否有错误 */
  error: string | null;
}

/**
 * 本地存储Hook
 * 
 * @param key 存储键名
 * @param initialValue 初始值
 * @returns 包含值、设置函数和错误信息的对象
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): UseLocalStorageReturn<T> {
  // 状态管理
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      // 尝试从localStorage读取
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const [error, setError] = useState<string | null>(null);

  // 设置值的函数
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      // 允许值是一个函数，这样我们就有了与useState相同的API
      const valueToStore = value instanceof Function ? value(storedValue) : value;

      // 保存到状态
      setStoredValue(valueToStore);

      // 保存到localStorage
      window.localStorage.setItem(key, JSON.stringify(valueToStore));

      // 清除错误
      setError(null);
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
      setError(`Failed to save to localStorage: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [key, storedValue]);

  // 移除值的函数
  const removeValue = useCallback(() => {
    try {
      // 从状态中移除
      setStoredValue(initialValue);

      // 从localStorage中移除
      window.localStorage.removeItem(key);

      // 清除错误
      setError(null);
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
      setError(`Failed to remove from localStorage: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [key, initialValue]);

  // 监听localStorage变化
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null) {
        try {
          const newValue = JSON.parse(event.newValue);
          setStoredValue(newValue);
          setError(null);
        } catch (error) {
          console.error(`Error parsing localStorage value for key "${key}":`, error);
          setError(`Failed to parse localStorage value: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };

    // 添加事件监听器
    window.addEventListener('storage', handleStorageChange);

    // 清理函数
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key]);

  return {
    value: storedValue,
    setValue,
    removeValue,
    error,
  };
}

/**
 * 批量本地存储Hook
 * 
 * 同时管理多个本地存储项
 * 
 * @example
 * ```tsx
 * const { values, setValues, removeValues } = useLocalStorageBatch({
 *   user: null,
 *   theme: 'light',
 *   language: 'zh-CN',
 * });
 * 
 * // 读取所有值
 * console.log(values.user, values.theme, values.language);
 * 
 * // 设置多个值
 * setValues({
 *   user: { id: 1, name: 'John' },
 *   theme: 'dark',
 * });
 * ```
 */
interface UseLocalStorageBatchReturn<T extends Record<string, any>> {
  /** 所有存储的值 */
  values: T;

  /** 设置多个值的函数 */
  setValues: (updates: Partial<T>) => void;

  /** 设置单个值的函数 */
  setValue: <K extends keyof T>(key: K, value: T[K]) => void;

  /** 移除所有值的函数 */
  removeValues: () => void;

  /** 移除单个值的函数 */
  removeValue: (key: keyof T) => void;

  /** 错误信息 */
  errors: Record<keyof T, string | null>;
}

/**
 * 批量本地存储Hook
 * 
 * @param initialValues 初始值对象
 * @returns 包含所有值、设置函数和错误信息的对象
 */
export function useLocalStorageBatch<T extends Record<string, any>>(
  initialValues: T
): UseLocalStorageBatchReturn<T> {
  // 为每个键创建单独的useLocalStorage实例
  const storageHooks = Object.keys(initialValues).reduce((acc, key) => {
    acc[key as keyof T] = useLocalStorage(key, initialValues[key as keyof T]);
    return acc;
  }, {} as Record<keyof T, UseLocalStorageReturn<any>>);

  // 提取所有值
  const values = Object.keys(storageHooks).reduce((acc, key) => {
    acc[key as keyof T] = storageHooks[key as keyof T].value;
    return acc;
  }, {} as T);

  // 提取所有错误
  const errors = Object.keys(storageHooks).reduce((acc, key) => {
    acc[key as keyof T] = storageHooks[key as keyof T].error;
    return acc;
  }, {} as Record<keyof T, string | null>);

  // 设置多个值的函数
  const setValues = useCallback((updates: Partial<T>) => {
    Object.entries(updates).forEach(([key, value]) => {
      storageHooks[key as keyof T].setValue(value);
    });
  }, [storageHooks]);

  // 设置单个值的函数
  const setValue = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    storageHooks[key].setValue(value);
  }, [storageHooks]);

  // 移除所有值的函数
  const removeValues = useCallback(() => {
    Object.values(storageHooks).forEach(hook => hook.removeValue());
  }, [storageHooks]);

  // 移除单个值的函数
  const removeValue = useCallback((key: keyof T) => {
    storageHooks[key].removeValue();
  }, [storageHooks]);

  return {
    values,
    setValues,
    setValue,
    removeValues,
    removeValue,
    errors,
  };
}

/**
 * 本地存储工具函数
 */
export const localStorageUtils = {
  /**
   * 检查localStorage是否可用
   */
  isAvailable(): boolean {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * 获取localStorage的大小（字节）
   */
  getSize(): number {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total;
  },

  /**
   * 清空所有localStorage
   */
  clear(): void {
    localStorage.clear();
  },

  /**
   * 获取所有localStorage键
   */
  getKeys(): string[] {
    return Object.keys(localStorage);
  },
};
