import { createMockUser, createMockToken } from '../test-utils';

// Mock认证API
export const mockAuthAPI = {
  // 用户登录
  loginUser: jest.fn().mockResolvedValue({
    user: createMockUser(),
    token: createMockToken(),
  }),

  // 用户注册
  registerUser: jest.fn().mockResolvedValue({
    user: createMockUser(),
    token: createMockToken(),
  }),

  // 用户登出
  logoutUser: jest.fn().mockResolvedValue(undefined),

  // 获取当前用户信息
  getCurrentUser: jest.fn().mockResolvedValue(createMockUser()),

  // 刷新令牌
  refreshToken: jest.fn().mockResolvedValue(createMockToken()),

  // 验证令牌
  verifyToken: jest.fn().mockResolvedValue(true),
};

// Mock错误响应
export const mockAuthAPIErrors = {
  // 登录失败
  loginFailed: jest.fn().mockRejectedValue({
    status: 401,
    data: { error: '用户名或密码错误' },
  }),

  // 注册失败
  registerFailed: jest.fn().mockRejectedValue({
    status: 400,
    data: { error: '用户名已存在' },
  }),

  // 网络错误
  networkError: jest.fn().mockRejectedValue({
    status: 500,
    data: { error: '网络连接失败' },
  }),

  // 令牌过期
  tokenExpired: jest.fn().mockRejectedValue({
    status: 401,
    data: { error: '令牌已过期' },
  }),
};

// 重置所有Mock
export const resetAuthAPIMocks = () => {
  Object.values(mockAuthAPI).forEach(mock => {
    if (jest.isMockFunction(mock)) {
      mock.mockClear();
    }
  });

  Object.values(mockAuthAPIErrors).forEach(mock => {
    if (jest.isMockFunction(mock)) {
      mock.mockClear();
    }
  });
};

// 设置Mock响应
export const setupAuthAPIMocks = (scenario: 'success' | 'error' = 'success') => {
  resetAuthAPIMocks();

  if (scenario === 'error') {
    mockAuthAPI.loginUser = mockAuthAPIErrors.loginFailed;
    mockAuthAPI.registerUser = mockAuthAPIErrors.registerFailed;
  }
};

// 导出默认Mock
export default mockAuthAPI;
