# AI写作助手 - 组件开发规范文档

## 概述

本文档定义了AI写作助手项目的完整组件开发规范体系，包括组件设计原则、状态管理规范、性能优化标准、可访问性要求和文档化体系，确保组件的高质量、可维护性和用户体验。

## 组件设计原则

### 单一职责原则
每个组件应该只负责一个特定的功能或UI区域，避免组件过于复杂。

```typescript
// ✅ 好的做法：单一职责
interface UserProfileProps {
  user: User;
  onEdit?: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, onEdit }) => {
  return (
    <div className="user-profile">
      <UserAvatar user={user} />
      <UserInfo user={user} />
      {onEdit && <EditButton onClick={onEdit} />}
    </div>
  );
};

// ❌ 不好的做法：多重职责
interface ComplexComponentProps {
  user: User;
  posts: Post[];
  comments: Comment[];
  onEdit: () => void;
  onDelete: () => void;
  onShare: () => void;
}
```

### 组合优于继承
使用组合模式来构建复杂组件，而不是通过继承来扩展功能。

```typescript
// ✅ 好的做法：组合模式
interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined';
  className?: string;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  variant = 'default', 
  className 
}) => {
  const baseClasses = 'rounded-lg p-4';
  const variantClasses = {
    default: 'bg-white shadow-sm',
    elevated: 'bg-white shadow-lg',
    outlined: 'bg-white border border-gray-200',
  };
  
  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </div>
  );
};

// 使用组合
<Card variant="elevated">
  <CardHeader title="用户信息" />
  <CardContent>
    <UserProfile user={user} />
  </CardContent>
  <CardFooter>
    <Button onClick={onEdit}>编辑</Button>
  </CardFooter>
</Card>
```

### 可复用性设计
组件应该设计为可复用的，通过props来配置不同的行为。

```typescript
// ✅ 好的做法：可复用组件
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  children,
  onClick,
  className,
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';
  
  const variantClasses = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  };
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  
  const disabledClasses = disabled || loading ? 'opacity-50 cursor-not-allowed' : '';
  
  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <Spinner className="mr-2" />}
      {children}
    </button>
  );
};
```

### 接口设计原则
组件的props接口应该清晰、一致且易于使用。

```typescript
// ✅ 好的做法：清晰的接口设计
interface FormFieldProps {
  // 必需属性
  label: string;
  name: string;
  
  // 可选属性（有默认值）
  type?: 'text' | 'email' | 'password' | 'number';
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  
  // 事件处理
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  
  // 验证
  error?: string;
  touched?: boolean;
  
  // 样式
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// 使用示例
<FormField
  label="邮箱地址"
  name="email"
  type="email"
  placeholder="请输入邮箱地址"
  required
  error={errors.email}
  touched={touched.email}
/>
```

## 状态管理规范

### 组件状态 vs 全局状态

#### 组件本地状态
适用于组件内部的状态，不与其他组件共享。

```typescript
// ✅ 组件本地状态
export const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({ 
  title, 
  children 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  return (
    <div className="border rounded-lg">
      <button
        className="w-full px-4 py-2 text-left font-medium"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {title}
        <ChevronIcon className={`ml-2 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
      {isExpanded && (
        <div className="px-4 py-2 border-t">
          {children}
        </div>
      )}
    </div>
  );
};
```

#### 全局状态管理
适用于需要在多个组件间共享的状态。

```typescript
// ✅ 全局状态管理 (Zustand)
interface AuthState {
  // 状态
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // 操作
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  // 初始状态
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  
  // 操作
  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login(credentials);
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },
  
  logout: () => {
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },
  
  setUser: (user) => set({ user }),
  setError: (error) => set({ error }),
}));
```

### 状态更新策略

#### 不可变更新
使用不可变的方式更新状态，避免直接修改状态对象。

```typescript
// ✅ 好的做法：不可变更新
const updateUserProfile = (updates: Partial<User>) => {
  set((state) => ({
    user: state.user ? { ...state.user, ...updates } : null,
  }));
};

// ❌ 不好的做法：直接修改
const updateUserProfile = (updates: Partial<User>) => {
  set((state) => {
    if (state.user) {
      Object.assign(state.user, updates); // 直接修改
    }
    return state;
  });
};
```

#### 批量更新
将多个相关的状态更新合并为一个更新操作。

```typescript
// ✅ 好的做法：批量更新
const handleFormSubmit = async (formData: FormData) => {
  set({ isLoading: true, error: null });
  
  try {
    const result = await submitForm(formData);
    set({
      data: result,
      isLoading: false,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    set({
      error: error.message,
      isLoading: false,
    });
  }
};
```

### 状态同步机制

#### 状态持久化
使用Zustand的persist中间件来持久化重要状态。

```typescript
// ✅ 状态持久化
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // 状态和操作...
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
```

#### 状态同步
确保相关状态之间的同步。

```typescript
// ✅ 状态同步
const useUserStore = create<UserState>((set, get) => ({
  user: null,
  preferences: null,
  
  setUser: (user) => {
    set({ user });
    // 同步用户偏好设置
    if (user) {
      loadUserPreferences(user.id).then(preferences => {
        set({ preferences });
      });
    }
  },
}));
```

## 性能优化

### 组件渲染优化

#### React.memo
使用React.memo来避免不必要的重新渲染。

```typescript
// ✅ 使用React.memo
interface UserCardProps {
  user: User;
  onEdit: (userId: string) => void;
  onDelete: (userId: string) => void;
}

export const UserCard = React.memo<UserCardProps>(({ user, onEdit, onDelete }) => {
  return (
    <div className="user-card">
      <UserAvatar user={user} />
      <UserInfo user={user} />
      <div className="actions">
        <Button onClick={() => onEdit(user.id)}>编辑</Button>
        <Button variant="danger" onClick={() => onDelete(user.id)}>删除</Button>
      </div>
    </div>
  );
});

UserCard.displayName = 'UserCard';
```

#### useMemo和useCallback
使用useMemo和useCallback来优化计算和函数引用。

```typescript
// ✅ 使用useMemo和useCallback
export const UserList: React.FC<UserListProps> = ({ users, onEdit, onDelete }) => {
  // 使用useMemo优化计算
  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => a.name.localeCompare(b.name));
  }, [users]);
  
  // 使用useCallback优化函数引用
  const handleEdit = useCallback((userId: string) => {
    onEdit(userId);
  }, [onEdit]);
  
  const handleDelete = useCallback((userId: string) => {
    onDelete(userId);
  }, [onDelete]);
  
  return (
    <div className="user-list">
      {sortedUsers.map(user => (
        <UserCard
          key={user.id}
          user={user}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
};
```

### 懒加载策略

#### 组件懒加载
使用React.lazy和Suspense来实现组件的懒加载。

```typescript
// ✅ 组件懒加载
const UserProfile = React.lazy(() => import('./UserProfile'));
const UserSettings = React.lazy(() => import('./UserSettings'));
const UserAnalytics = React.lazy(() => import('./UserAnalytics'));

export const UserDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  
  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return <UserProfile />;
      case 'settings':
        return <UserSettings />;
      case 'analytics':
        return <UserAnalytics />;
      default:
        return <UserProfile />;
    }
  };
  
  return (
    <div className="user-dashboard">
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      <Suspense fallback={<LoadingSpinner />}>
        {renderTabContent()}
      </Suspense>
    </div>
  );
};
```

#### 图片懒加载
实现图片的懒加载来提升性能。

```typescript
// ✅ 图片懒加载组件
interface LazyImageProps {
  src: string;
  alt: string;
  placeholder?: string;
  className?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  placeholder = '/placeholder.png',
  className,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    
    if (imgRef.current) {
      observer.observe(imgRef.current);
    }
    
    return () => observer.disconnect();
  }, []);
  
  return (
    <img
      ref={imgRef}
      src={isInView ? src : placeholder}
      alt={alt}
      className={`transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      onLoad={() => setIsLoaded(true)}
    />
  );
};
```

### 内存泄漏防护

#### 清理副作用
确保在组件卸载时清理所有的副作用。

```typescript
// ✅ 清理副作用
export const DataFetcher: React.FC<DataFetcherProps> = ({ url }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        const response = await fetch(url);
        const result = await response.json();
        
        if (isMounted) {
          setData(result);
          setLoading(false);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Failed to fetch data:', error);
          setLoading(false);
        }
      }
    };
    
    fetchData();
    
    return () => {
      isMounted = false;
    };
  }, [url]);
  
  if (loading) return <LoadingSpinner />;
  if (!data) return <ErrorMessage />;
  
  return <DataDisplay data={data} />;
};
```

#### 事件监听器清理
确保清理所有的事件监听器。

```typescript
// ✅ 事件监听器清理
export const KeyboardHandler: React.FC<KeyboardHandlerProps> = ({ onKeyPress }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      onKeyPress(event);
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onKeyPress]);
  
  return null;
};
```

## 可访问性规范

### ARIA属性标准

#### 语义化HTML
使用语义化的HTML元素来提供更好的可访问性。

```typescript
// ✅ 语义化HTML
export const Navigation: React.FC<NavigationProps> = ({ items }) => {
  return (
    <nav aria-label="主导航">
      <ul role="menubar">
        {items.map(item => (
          <li key={item.id} role="none">
            <a
              href={item.href}
              role="menuitem"
              aria-current={item.isActive ? 'page' : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
```

#### ARIA标签和描述
为交互元素提供清晰的标签和描述。

```typescript
// ✅ ARIA标签和描述
export const SearchInput: React.FC<SearchInputProps> = ({ 
  value, 
  onChange, 
  placeholder 
}) => {
  const [searchResults, setSearchResults] = useState([]);
  
  return (
    <div>
      <label htmlFor="search-input" className="sr-only">
        搜索内容
      </label>
      <input
        id="search-input"
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-describedby="search-results"
        aria-expanded={searchResults.length > 0}
        aria-controls="search-results"
      />
      {searchResults.length > 0 && (
        <ul id="search-results" role="listbox">
          {searchResults.map(result => (
            <li key={result.id} role="option">
              {result.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
```

### 键盘导航支持

#### 焦点管理
确保所有交互元素都可以通过键盘访问。

```typescript
// ✅ 焦点管理
export const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children 
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      // 保存之前的焦点
      const previousFocus = document.activeElement;
      
      // 将焦点移到模态框
      closeButtonRef.current?.focus();
      
      // 限制焦点在模态框内
      const handleTabKey = (event: KeyboardEvent) => {
        if (event.key === 'Tab') {
          const focusableElements = modalRef.current?.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          
          if (focusableElements) {
            const firstElement = focusableElements[0] as HTMLElement;
            const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
            
            if (event.shiftKey) {
              if (document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
              }
            } else {
              if (document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
              }
            }
          }
        }
      };
      
      document.addEventListener('keydown', handleTabKey);
      
      return () => {
        document.removeEventListener('keydown', handleTabKey);
        // 恢复之前的焦点
        (previousFocus as HTMLElement)?.focus();
      };
    }
  }, [isOpen]);
  
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div ref={modalRef} className="modal-content">
        <div className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="关闭对话框"
          >
            ×
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};
```

#### 快捷键支持
为常用操作提供键盘快捷键。

```typescript
// ✅ 快捷键支持
export const DocumentEditor: React.FC<DocumentEditorProps> = ({ 
  content, 
  onSave, 
  onUndo, 
  onRedo 
}) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl/Cmd + S: 保存
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        onSave();
      }
      
      // Ctrl/Cmd + Z: 撤销
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        onUndo();
      }
      
      // Ctrl/Cmd + Shift + Z: 重做
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && event.shiftKey) {
        event.preventDefault();
        onRedo();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onSave, onUndo, onRedo]);
  
  return (
    <div className="document-editor">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        aria-label="文档内容编辑器"
      />
    </div>
  );
};
```

### 屏幕阅读器兼容

#### 语义化结构
确保页面结构对屏幕阅读器友好。

```typescript
// ✅ 语义化结构
export const Article: React.FC<ArticleProps> = ({ title, content, author, date }) => {
  return (
    <article>
      <header>
        <h1>{title}</h1>
        <div className="article-meta">
          <span>作者: {author}</span>
          <time dateTime={date.toISOString()}>
            {date.toLocaleDateString()}
          </time>
        </div>
      </header>
      <main>
        <div className="article-content">
          {content}
        </div>
      </main>
      <footer>
        <nav aria-label="文章导航">
          <a href="#comments">评论</a>
          <a href="#share">分享</a>
        </nav>
      </footer>
    </article>
  );
};
```

#### 状态通知
为动态内容变化提供状态通知。

```typescript
// ✅ 状态通知
export const LiveRegion: React.FC<LiveRegionProps> = ({ message, type }) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className={`live-region ${type}`}
      role="status"
    >
      {message}
    </div>
  );
};

// 使用示例
const [notification, setNotification] = useState('');

const handleSave = async () => {
  try {
    await saveData();
    setNotification('数据保存成功');
  } catch (error) {
    setNotification('数据保存失败');
  }
};

return (
  <div>
    <button onClick={handleSave}>保存</button>
    <LiveRegion message={notification} type="success" />
  </div>
);
```

## 组件文档

### Storybook集成

#### 基础Story配置
为每个组件创建Storybook文档。

```typescript
// ✅ Storybook配置
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'danger'],
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
    },
    disabled: {
      control: { type: 'boolean' },
    },
    loading: {
      control: { type: 'boolean' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: '主要按钮',
  },
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: '次要按钮',
  },
};

export const Danger: Story = {
  args: {
    variant: 'danger',
    children: '危险按钮',
  },
};

export const Loading: Story = {
  args: {
    loading: true,
    children: '加载中',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: '禁用按钮',
  },
};
```

#### 交互式Story
创建支持交互的Story来演示组件行为。

```typescript
// ✅ 交互式Story
export const Interactive: Story = {
  args: {
    children: '点击我',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    
    await userEvent.click(button);
  },
};

export const WithForm: Story = {
  render: () => {
    const [count, setCount] = useState(0);
    
    return (
      <div>
        <p>点击次数: {count}</p>
        <Button onClick={() => setCount(count + 1)}>
          增加计数
        </Button>
      </div>
    );
  },
};
```

### 组件API文档

#### JSDoc注释
为组件和props添加详细的JSDoc注释。

```typescript
// ✅ JSDoc注释
/**
 * 按钮组件
 * 
 * 支持多种样式变体和尺寸，适用于各种交互场景。
 * 
 * @example
 * ```tsx
 * <Button variant="primary" size="md" onClick={handleClick}>
 *   点击我
 * </Button>
 * ```
 */
interface ButtonProps {
  /** 按钮样式变体 */
  variant?: 'primary' | 'secondary' | 'danger';
  
  /** 按钮尺寸 */
  size?: 'sm' | 'md' | 'lg';
  
  /** 是否禁用 */
  disabled?: boolean;
  
  /** 是否显示加载状态 */
  loading?: boolean;
  
  /** 按钮内容 */
  children: React.ReactNode;
  
  /** 点击事件处理函数 */
  onClick?: () => void;
  
  /** 自定义CSS类名 */
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  children,
  onClick,
  className,
}) => {
  // 组件实现...
};
```

#### 使用示例
提供完整的使用示例。

```typescript
// ✅ 使用示例
/**
 * 表单组件
 * 
 * 用于收集用户输入的表单组件，支持验证和错误处理。
 * 
 * @example
 * ```tsx
 * const MyForm = () => {
 *   const [formData, setFormData] = useState({
 *     email: '',
 *     password: '',
 *   });
 *   
 *   const handleSubmit = (data) => {
 *     console.log('表单数据:', data);
 *   };
 *   
 *   return (
 *     <Form onSubmit={handleSubmit}>
 *       <FormField
 *         label="邮箱"
 *         name="email"
 *         type="email"
 *         required
 *       />
 *       <FormField
 *         label="密码"
 *         name="password"
 *         type="password"
 *         required
 *       />
 *       <Button type="submit">提交</Button>
 *     </Form>
 *   );
 * };
 * ```
 */
```

### 设计系统集成

#### 设计令牌
使用设计令牌来保持样式一致性。

```typescript
// ✅ 设计令牌
export const designTokens = {
  colors: {
    primary: {
      50: '#eff6ff',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
    },
    gray: {
      50: '#f9fafb',
      100: '#f3f4f6',
      500: '#6b7280',
      900: '#111827',
    },
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  typography: {
    fontSizes: {
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
    },
    fontWeights: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    full: '9999px',
  },
} as const;

// 使用设计令牌
export const Button: React.FC<ButtonProps> = ({ variant, size, ...props }) => {
  const baseClasses = `
    inline-flex items-center justify-center
    font-medium rounded-md
    focus:outline-none focus:ring-2 focus:ring-offset-2
    transition-colors
  `;
  
  const variantClasses = {
    primary: `
      bg-blue-600 text-white
      hover:bg-blue-700
      focus:ring-blue-500
    `,
    secondary: `
      bg-gray-200 text-gray-900
      hover:bg-gray-300
      focus:ring-gray-500
    `,
  };
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  
  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
      {...props}
    />
  );
};
```

## 最佳实践

### 组件开发最佳实践

#### 1. 组件命名
使用PascalCase命名组件，文件名与组件名保持一致。

```typescript
// ✅ 好的命名
// UserProfile.tsx
export const UserProfile: React.FC<UserProfileProps> = () => {};

// UserProfileCard.tsx
export const UserProfileCard: React.FC<UserProfileCardProps> = () => {};

// ❌ 不好的命名
// userProfile.tsx
export const userProfile = () => {};

// Profile.tsx (不明确)
export const Profile: React.FC<ProfileProps> = () => {};
```

#### 2. Props接口设计
Props接口应该清晰、一致且易于扩展。

```typescript
// ✅ 好的Props设计
interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
}

// ❌ 不好的Props设计
interface ButtonProps {
  className?: string;
  variant?: string; // 类型不明确
  size?: any; // 类型过于宽泛
  onClick?: Function; // 函数签名不明确
}
```

#### 3. 错误边界
为组件添加错误边界来处理异常情况。

```typescript
// ✅ 错误边界组件
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('组件错误:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>组件加载失败</h2>
          <p>抱歉，组件出现了问题。请刷新页面重试。</p>
          <button onClick={() => this.setState({ hasError: false })}>
            重试
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}

// 使用错误边界
<ErrorBoundary>
  <UserProfile user={user} />
</ErrorBoundary>
```

### 性能优化最佳实践

#### 1. 避免不必要的重新渲染
使用React.memo、useMemo和useCallback来优化性能。

```typescript
// ✅ 性能优化
export const ExpensiveComponent = React.memo<ExpensiveComponentProps>(({ 
  data, 
  onUpdate 
}) => {
  // 使用useMemo缓存计算结果
  const processedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      processed: item.value * 2,
    }));
  }, [data]);
  
  // 使用useCallback缓存函数
  const handleUpdate = useCallback((id: string, value: number) => {
    onUpdate(id, value);
  }, [onUpdate]);
  
  return (
    <div>
      {processedData.map(item => (
        <DataItem
          key={item.id}
          item={item}
          onUpdate={handleUpdate}
        />
      ))}
    </div>
  );
});
```

#### 2. 虚拟化长列表
对于长列表使用虚拟化来提升性能。

```typescript
// ✅ 虚拟化列表
import { FixedSizeList as List } from 'react-window';

export const VirtualizedList: React.FC<VirtualizedListProps> = ({ items }) => {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      <ListItem item={items[index]} />
    </div>
  );
  
  return (
    <List
      height={400}
      itemCount={items.length}
      itemSize={50}
      width="100%"
    >
      {Row}
    </List>
  );
};
```

### 可维护性最佳实践

#### 1. 组件拆分
将复杂组件拆分为更小的、可复用的组件。

```typescript
// ✅ 组件拆分
export const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  return (
    <div className="user-dashboard">
      <DashboardHeader user={user} />
      <DashboardContent>
        <UserStats user={user} />
        <RecentActivity user={user} />
        <QuickActions user={user} />
      </DashboardContent>
      <DashboardFooter />
    </div>
  );
};

// 拆分的子组件
const DashboardHeader: React.FC<{ user: User }> = ({ user }) => (
  <header className="dashboard-header">
    <UserAvatar user={user} />
    <UserInfo user={user} />
  </header>
);

const UserStats: React.FC<{ user: User }> = ({ user }) => (
  <section className="user-stats">
    <StatCard title="文章数" value={user.articleCount} />
    <StatCard title="关注者" value={user.followerCount} />
    <StatCard title="获赞数" value={user.likeCount} />
  </section>
);
```

#### 2. 自定义Hook
将复杂的逻辑提取到自定义Hook中。

```typescript
// ✅ 自定义Hook
export const useUserData = (userId: string) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const userData = await userAPI.getUser(userId);
        setUser(userData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUser();
  }, [userId]);
  
  const updateUser = useCallback(async (updates: Partial<User>) => {
    try {
      const updatedUser = await userAPI.updateUser(userId, updates);
      setUser(updatedUser);
    } catch (err) {
      setError(err.message);
    }
  }, [userId]);
  
  return { user, loading, error, updateUser };
};

// 使用自定义Hook
export const UserProfile: React.FC<{ userId: string }> = ({ userId }) => {
  const { user, loading, error, updateUser } = useUserData(userId);
  
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!user) return <NotFound />;
  
  return (
    <div className="user-profile">
      <UserInfo user={user} onUpdate={updateUser} />
    </div>
  );
};
```

## 常见问题解决

### Q: 如何处理组件的条件渲染？
A: 使用条件渲染模式，确保组件结构清晰且易于理解。

### Q: 如何优化大型组件的性能？
A: 使用React.memo、useMemo、useCallback，并考虑组件拆分和虚拟化。

### Q: 如何确保组件的可访问性？
A: 使用语义化HTML、ARIA属性、键盘导航支持和屏幕阅读器兼容性。

### Q: 如何管理组件的状态？
A: 根据状态的作用范围选择合适的方案：本地状态、Context或状态管理库。

### Q: 如何编写可测试的组件？
A: 保持组件的纯函数特性，使用依赖注入，并避免副作用。

## 更新日志

### v1.0.0 (当前版本)
- ✅ 完整的组件设计原则
- ✅ 状态管理规范
- ✅ 性能优化标准
- ✅ 可访问性规范
- ✅ 组件文档体系
- ✅ 最佳实践指南

---

**记住**: 良好的组件设计是高质量前端应用的基础，遵循这些规范能够显著提高组件的可维护性、性能和用户体验！
