import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { z } from 'zod';

// 用户信息验证模式
const userSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string().email(),
  isActive: z.boolean(),
  isVerified: z.boolean(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  lastLogin: z.string().optional(),
});

// 令牌信息验证模式
const tokenSchema = z.object({
  accessToken: z.string(),
  tokenType: z.string(),
  expiresIn: z.number(),
});

// 用户信息类型
type User = z.infer<typeof userSchema>;

// 令牌信息类型
type Token = z.infer<typeof tokenSchema>;

// 认证状态类型
interface AuthState {
  user: User | null;
  token: Token | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

// 认证操作类型
interface AuthActions {
  // 设置用户信息
  setUser: (user: User | null) => void;

  // 设置令牌信息
  setToken: (token: Token | null) => void;

  // 设置加载状态
  setLoading: (loading: boolean) => void;

  // 设置错误信息
  setError: (error: string | null) => void;

  // 用户登录
  login: (user: User, token: Token) => void;

  // 用户登出
  logout: () => void;

  // 清除错误
  clearError: () => void;

  // 更新用户信息
  updateUser: (updates: Partial<User>) => void;

  // 检查令牌是否过期
  isTokenExpired: () => boolean;
}

// 认证Store类型
type AuthStore = AuthState & AuthActions;

// 创建认证Store
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      user: null,
      token: null,
      isLoading: false,
      error: null,
      isAuthenticated: false,

      // 设置用户信息
      setUser: (user: User | null) => {
        try {
          // 验证用户数据
          if (user) {
            userSchema.parse(user);
          }

          set({
            user,
            isAuthenticated: !!user,
          });
        } catch (error) {
          console.error('设置用户信息失败:', error);
          set({ error: '用户信息格式错误' });
        }
      },

      // 设置令牌信息
      setToken: (token: Token | null) => {
        try {
          // 验证令牌数据
          if (token) {
            tokenSchema.parse(token);
          }

          set({ token });
        } catch (error) {
          console.error('设置令牌信息失败:', error);
          set({ error: '令牌信息格式错误' });
        }
      },

      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // 设置错误信息
      setError: (error: string | null) => {
        set({ error });
      },

      // 用户登录
      login: (user: User, token: Token) => {
        try {
          // 验证输入数据
          userSchema.parse(user);
          tokenSchema.parse(token);

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          console.error('登录失败:', error);
          set({
            error: '登录数据格式错误',
            isLoading: false,
          });
        }
      },

      // 用户登出
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },

      // 清除错误
      clearError: () => {
        set({ error: null });
      },

      // 更新用户信息
      updateUser: (updates: Partial<User>) => {
        const currentUser = get().user;
        if (!currentUser) {
          set({ error: '用户未登录' });
          return;
        }

        try {
          const updatedUser = { ...currentUser, ...updates };
          userSchema.parse(updatedUser);

          set({
            user: updatedUser,
            error: null,
          });
        } catch (error) {
          console.error('更新用户信息失败:', error);
          set({ error: '用户信息更新失败' });
        }
      },

      // 检查令牌是否过期
      isTokenExpired: () => {
        const token = get().token;
        if (!token) return true;

        try {
          // 解析JWT令牌（不验证签名，只获取过期时间）
          const payload = JSON.parse(atob(token.accessToken.split('.')[1]));
          const expirationTime = payload.exp * 1000; // 转换为毫秒
          const currentTime = Date.now();

          return currentTime >= expirationTime;
        } catch (error) {
          console.error('检查令牌过期失败:', error);
          return true; // 解析失败视为过期
        }
      },
    }),
    {
      name: 'auth-storage', // 本地存储键名
      partialize: (state) => ({
        // 只持久化用户和令牌信息，不持久化加载状态和错误
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // 重新水合时的处理
        if (state) {
          // 检查令牌是否过期
          if (state.isTokenExpired()) {
            state.logout();
          }
        }
      },
    }
  )
);
