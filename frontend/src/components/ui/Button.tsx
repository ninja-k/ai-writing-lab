/**
 * 按钮组件
 * 
 * 支持多种样式变体和尺寸，适用于各种交互场景。
 * 遵循可访问性标准，支持键盘导航和屏幕阅读器。
 * 
 * @example
 * ```tsx
 * <Button variant="primary" size="md" onClick={handleClick}>
 *   点击我
 * </Button>
 * ```
 */
import React from 'react';
import { clsx } from 'clsx';

// 设计令牌
const designTokens = {
  colors: {
    primary: {
      50: '#eff6ff',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
    },
    secondary: {
      50: '#f9fafb',
      100: '#f3f4f6',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
    },
    danger: {
      50: '#fef2f2',
      500: '#ef4444',
      600: '#dc2626',
      700: '#b91c1c',
    },
  },
  spacing: {
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1rem',
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
  },
} as const;

/**
 * 按钮组件属性接口
 */
interface ButtonProps {
  /** 按钮样式变体 */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';

  /** 按钮尺寸 */
  size?: 'sm' | 'md' | 'lg';

  /** 是否禁用 */
  disabled?: boolean;

  /** 是否显示加载状态 */
  loading?: boolean;

  /** 按钮类型 */
  type?: 'button' | 'submit' | 'reset';

  /** 按钮内容 */
  children: React.ReactNode;

  /** 点击事件处理函数 */
  onClick?: () => void;

  /** 自定义CSS类名 */
  className?: string;

  /** 按钮的aria标签 */
  'aria-label'?: string;

  /** 按钮的aria描述 */
  'aria-describedby'?: string;
}

/**
 * 按钮组件
 * 
 * 一个功能完整、可访问性良好的按钮组件，支持多种样式和状态。
 */
export const Button = React.memo<ButtonProps>(({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  type = 'button',
  children,
  onClick,
  className,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedby,
}) => {
  // 基础样式类
  const baseClasses = clsx(
    'inline-flex items-center justify-center',
    'font-medium rounded-md',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'transition-all duration-200',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'active:scale-95',
  );

  // 变体样式类
  const variantClasses = {
    primary: clsx(
      'bg-blue-600 text-white',
      'hover:bg-blue-700',
      'focus:ring-blue-500',
      'active:bg-blue-800',
    ),
    secondary: clsx(
      'bg-gray-200 text-gray-900',
      'hover:bg-gray-300',
      'focus:ring-gray-500',
      'active:bg-gray-400',
    ),
    danger: clsx(
      'bg-red-600 text-white',
      'hover:bg-red-700',
      'focus:ring-red-500',
      'active:bg-red-800',
    ),
    ghost: clsx(
      'bg-transparent text-gray-700',
      'hover:bg-gray-100',
      'focus:ring-gray-500',
      'active:bg-gray-200',
    ),
  };

  // 尺寸样式类
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  // 加载状态样式
  const loadingClasses = loading ? 'cursor-wait' : '';

  // 合并所有样式类
  const buttonClasses = clsx(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    loadingClasses,
    className,
  );

  // 处理点击事件
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) {
      event.preventDefault();
      return;
    }

    onClick?.();
  };

  // 处理键盘事件
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!disabled && !loading) {
        onClick?.();
      }
    }
  };

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={disabled || loading}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedby}
      aria-busy={loading}
      aria-disabled={disabled}
    >
      {/* 加载指示器 */}
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}

      {/* 按钮内容 */}
      <span className={loading ? 'opacity-75' : ''}>
        {children}
      </span>
    </button>
  );
});

Button.displayName = 'Button';

// 导出设计令牌供其他组件使用
export { designTokens };
