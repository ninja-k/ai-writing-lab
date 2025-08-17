import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '../authStore';

// 模拟Zustand的persist中间件
jest.mock('zustand/middleware', () => ({
  persist: (config: any) => config,
}));

// 测试数据
const mockUser = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  isActive: true,
  isVerified: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  lastLogin: '2024-01-01T00:00:00Z',
};

const mockToken = {
  accessToken: 'mock.jwt.token',
  tokenType: 'bearer',
  expiresIn: 3600,
};

// 测试用例描述
describe('AuthStore', () => {
  // 每个测试前重置store状态
  beforeEach(() => {
    const { result } = renderHook(() => useAuthStore());
    act(() => {
      result.current.logout();
    });
  });

  // 初始状态测试
  describe('初始状态测试', () => {
    it('应该具有正确的初始状态', () => {
      const { result } = renderHook(() => useAuthStore());

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // 用户管理测试
  describe('用户管理测试', () => {
    it('应该正确设置用户信息', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setUser(mockUser);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it('应该正确清除用户信息', () => {
      const { result } = renderHook(() => useAuthStore());

      // 先设置用户
      act(() => {
        result.current.setUser(mockUser);
      });

      // 再清除用户
      act(() => {
        result.current.setUser(null);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('应该验证用户数据格式', () => {
      const { result } = renderHook(() => useAuthStore());

      const invalidUser = {
        id: 'invalid', // 应该是数字
        username: 'test',
        email: 'invalid-email', // 无效邮箱
        isActive: true,
        isVerified: true,
      };

      act(() => {
        result.current.setUser(invalidUser as any);
      });

      expect(result.current.error).toBe('用户信息格式错误');
      expect(result.current.user).toBeNull();
    });
  });

  // 令牌管理测试
  describe('令牌管理测试', () => {
    it('应该正确设置令牌信息', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setToken(mockToken);
      });

      expect(result.current.token).toEqual(mockToken);
      expect(result.current.error).toBeNull();
    });

    it('应该正确清除令牌信息', () => {
      const { result } = renderHook(() => useAuthStore());

      // 先设置令牌
      act(() => {
        result.current.setToken(mockToken);
      });

      // 再清除令牌
      act(() => {
        result.current.setToken(null);
      });

      expect(result.current.token).toBeNull();
    });

    it('应该验证令牌数据格式', () => {
      const { result } = renderHook(() => useAuthStore());

      const invalidToken = {
        accessToken: '', // 空字符串
        tokenType: 'bearer',
        expiresIn: 'invalid', // 应该是数字
      };

      act(() => {
        result.current.setToken(invalidToken as any);
      });

      expect(result.current.error).toBe('令牌信息格式错误');
      expect(result.current.token).toBeNull();
    });
  });

  // 登录登出测试
  describe('登录登出测试', () => {
    it('应该正确处理用户登录', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.login(mockUser, mockToken);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.token).toEqual(mockToken);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('应该正确处理用户登出', () => {
      const { result } = renderHook(() => useAuthStore());

      // 先登录
      act(() => {
        result.current.login(mockUser, mockToken);
      });

      // 再登出
      act(() => {
        result.current.logout();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('应该验证登录数据格式', () => {
      const { result } = renderHook(() => useAuthStore());

      const invalidUser = { ...mockUser, email: 'invalid-email' };
      const invalidToken = { ...mockToken, accessToken: '' };

      act(() => {
        result.current.login(invalidUser, invalidToken);
      });

      expect(result.current.error).toBe('登录数据格式错误');
      expect(result.current.isLoading).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
    });
  });

  // 状态管理测试
  describe('状态管理测试', () => {
    it('应该正确设置加载状态', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.isLoading).toBe(true);

      act(() => {
        result.current.setLoading(false);
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('应该正确设置错误信息', () => {
      const { result } = renderHook(() => useAuthStore());

      const errorMessage = '测试错误信息';

      act(() => {
        result.current.setError(errorMessage);
      });

      expect(result.current.error).toBe(errorMessage);

      act(() => {
        result.current.setError(null);
      });

      expect(result.current.error).toBeNull();
    });

    it('应该正确清除错误信息', () => {
      const { result } = renderHook(() => useAuthStore());

      // 先设置错误
      act(() => {
        result.current.setError('测试错误');
      });

      // 再清除错误
      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });
  });

  // 用户信息更新测试
  describe('用户信息更新测试', () => {
    it('应该正确更新用户信息', () => {
      const { result } = renderHook(() => useAuthStore());

      // 先设置用户
      act(() => {
        result.current.setUser(mockUser);
      });

      // 更新用户信息
      const updates = {
        username: 'updateduser',
        isVerified: false,
      };

      act(() => {
        result.current.updateUser(updates);
      });

      expect(result.current.user?.username).toBe('updateduser');
      expect(result.current.user?.isVerified).toBe(false);
      expect(result.current.user?.email).toBe(mockUser.email); // 其他字段保持不变
      expect(result.current.error).toBeNull();
    });

    it('应该在用户未登录时拒绝更新', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.updateUser({ username: 'newuser' });
      });

      expect(result.current.error).toBe('用户未登录');
    });

    it('应该验证更新后的用户数据格式', () => {
      const { result } = renderHook(() => useAuthStore());

      // 先设置用户
      act(() => {
        result.current.setUser(mockUser);
      });

      // 尝试更新为无效数据
      act(() => {
        result.current.updateUser({ email: 'invalid-email' });
      });

      expect(result.current.error).toBe('用户信息更新失败');
      expect(result.current.user).toEqual(mockUser); // 用户信息应该保持不变
    });
  });

  // 令牌过期检查测试
  describe('令牌过期检查测试', () => {
    it('应该正确检测未过期的令牌', () => {
      const { result } = renderHook(() => useAuthStore());

      // 创建一个未过期的JWT令牌（过期时间为未来1小时）
      const futureTime = Math.floor(Date.now() / 1000) + 3600;
      const payload = { exp: futureTime };
      const token = {
        ...mockToken,
        accessToken: `header.${btoa(JSON.stringify(payload))}.signature`,
      };

      act(() => {
        result.current.setToken(token);
      });

      expect(result.current.isTokenExpired()).toBe(false);
    });

    it('应该正确检测已过期的令牌', () => {
      const { result } = renderHook(() => useAuthStore());

      // 创建一个已过期的JWT令牌（过期时间为过去1小时）
      const pastTime = Math.floor(Date.now() / 1000) - 3600;
      const payload = { exp: pastTime };
      const token = {
        ...mockToken,
        accessToken: `header.${btoa(JSON.stringify(payload))}.signature`,
      };

      act(() => {
        result.current.setToken(token);
      });

      expect(result.current.isTokenExpired()).toBe(true);
    });

    it('应该在令牌为空时返回过期', () => {
      const { result } = renderHook(() => useAuthStore());

      expect(result.current.isTokenExpired()).toBe(true);
    });

    it('应该在令牌格式错误时返回过期', () => {
      const { result } = renderHook(() => useAuthStore());

      const invalidToken = {
        ...mockToken,
        accessToken: 'invalid.jwt.token',
      };

      act(() => {
        result.current.setToken(invalidToken);
      });

      expect(result.current.isTokenExpired()).toBe(true);
    });
  });

  // 错误处理测试
  describe('错误处理测试', () => {
    it('应该在设置无效用户时设置错误', () => {
      const { result } = renderHook(() => useAuthStore());

      const invalidUser = {
        id: 'invalid',
        username: '',
        email: 'invalid-email',
        isActive: true,
        isVerified: true,
      };

      act(() => {
        result.current.setUser(invalidUser as any);
      });

      expect(result.current.error).toBe('用户信息格式错误');
    });

    it('应该在设置无效令牌时设置错误', () => {
      const { result } = renderHook(() => useAuthStore());

      const invalidToken = {
        accessToken: '',
        tokenType: '',
        expiresIn: -1,
      };

      act(() => {
        result.current.setToken(invalidToken);
      });

      expect(result.current.error).toBe('令牌信息格式错误');
    });

    it('应该在登录数据无效时设置错误', () => {
      const { result } = renderHook(() => useAuthStore());

      const invalidUser = { ...mockUser, email: 'invalid-email' };
      const invalidToken = { ...mockToken, accessToken: '' };

      act(() => {
        result.current.login(invalidUser, invalidToken);
      });

      expect(result.current.error).toBe('登录数据格式错误');
    });
  });
});
