/**
 * 错误边界组件
 * 
 * 用于捕获子组件中的JavaScript错误，记录错误信息，并显示降级UI。
 * 遵循React错误边界的最佳实践。
 * 
 * @example
 * ```tsx
 * <ErrorBoundary fallback={<ErrorFallback />}>
 *   <MyComponent />
 * </ErrorBoundary>
 * ```
 */
import React from 'react';

/**
 * 错误边界状态接口
 */
interface ErrorBoundaryState {
  /** 是否有错误 */
  hasError: boolean;

  /** 错误对象 */
  error?: Error;

  /** 错误信息 */
  errorInfo?: React.ErrorInfo;
}

/**
 * 错误边界属性接口
 */
interface ErrorBoundaryProps {
  /** 子组件 */
  children: React.ReactNode;

  /** 错误时的降级UI */
  fallback?: React.ComponentType<{
    error?: Error;
    errorInfo?: React.ErrorInfo;
    resetError: () => void;
  }>;

  /** 错误处理函数 */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;

  /** 是否在开发模式下显示错误详情 */
  showErrorDetails?: boolean;
}

/**
 * 默认错误降级组件
 */
const DefaultErrorFallback: React.FC<{
  error?: Error;
  errorInfo?: React.ErrorInfo;
  resetError: () => void;
}> = ({ error, errorInfo, resetError }) => {
  return (
    <div className="error-boundary min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
        <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
          <svg
            className="w-6 h-6 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>

        <div className="mt-4 text-center">
          <h3 className="text-lg font-medium text-gray-900">
            组件加载失败
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            抱歉，组件出现了问题。请刷新页面重试。
          </p>

          {process.env.NODE_ENV === 'development' && error && (
            <details className="mt-4 text-left">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
                查看错误详情
              </summary>
              <div className="mt-2 p-3 bg-gray-100 rounded text-xs font-mono text-gray-800 overflow-auto max-h-40">
                <div className="mb-2">
                  <strong>错误信息:</strong>
                  <div className="mt-1">{error.message}</div>
                </div>
                {errorInfo && (
                  <div>
                    <strong>组件栈:</strong>
                    <div className="mt-1 whitespace-pre-wrap">
                      {errorInfo.componentStack}
                    </div>
                  </div>
                )}
              </div>
            </details>
          )}

          <div className="mt-6 flex justify-center space-x-3">
            <button
              onClick={resetError}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              重试
            </button>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              刷新页面
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 错误边界组件
 * 
 * 用于捕获子组件中的JavaScript错误，记录错误信息，并显示降级UI。
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  /**
   * 当子组件抛出错误时调用
   * 
   * @param error 错误对象
   * @param errorInfo 错误信息
   * @returns 新的状态对象
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // 更新状态，下次渲染时显示降级UI
    return { hasError: true, error };
  }

  /**
   * 当子组件抛出错误时调用
   * 
   * @param error 错误对象
   * @param errorInfo 错误信息
   */
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // 记录错误信息
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // 调用自定义错误处理函数
    this.props.onError?.(error, errorInfo);

    // 更新状态以包含错误信息
    this.setState({ error, errorInfo });

    // 在生产环境中，可以将错误信息发送到错误报告服务
    if (process.env.NODE_ENV === 'production') {
      // 这里可以集成错误报告服务，如Sentry
      // reportErrorToService(error, errorInfo);
    }
  }

  /**
   * 重置错误状态
   */
  resetError = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;

      return (
        <FallbackComponent
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          resetError={this.resetError}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * 高阶组件：为组件添加错误边界
 * 
 * @param Component 要包装的组件
 * @param errorBoundaryProps 错误边界属性
 * @returns 包装后的组件
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  const WrappedComponent: React.FC<P> = (props) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}

/**
 * Hook：用于函数组件中的错误处理
 * 
 * @example
 * ```tsx
 * const MyComponent = () => {
 *   const { error, setError, clearError } = useErrorHandler();
 *   
 *   if (error) {
 *     return <div>Error: {error.message}</div>;
 *   }
 *   
 *   return <div>My Component</div>;
 * };
 * ```
 */
export function useErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const clearError = React.useCallback(() => {
    setError(null);
  }, []);

  const handleError = React.useCallback((error: Error) => {
    console.error('Component error:', error);
    setError(error);
  }, []);

  return {
    error,
    setError: handleError,
    clearError,
  };
}

/**
 * 异步错误边界Hook
 * 
 * 用于处理异步操作中的错误
 * 
 * @example
 * ```tsx
 * const MyComponent = () => {
 *   const { error, handleAsync } = useAsyncErrorHandler();
 *   
 *   const handleClick = () => {
 *     handleAsync(async () => {
 *       await someAsyncOperation();
 *     });
 *   };
 *   
 *   if (error) {
 *     return <div>Error: {error.message}</div>;
 *   }
 *   
 *   return <button onClick={handleClick}>Click me</button>;
 * };
 * ```
 */
export function useAsyncErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const handleAsync = React.useCallback(async (asyncFn: () => Promise<void>) => {
    try {
      setError(null);
      await asyncFn();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error('Async error:', error);
      setError(error);
    }
  }, []);

  const clearError = React.useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    handleAsync,
    clearError,
  };
}
