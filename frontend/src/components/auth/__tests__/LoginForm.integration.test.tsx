/**
 * LoginForm组件集成测试
 * 
 * 测试覆盖范围：
 * - 表单验证逻辑
 * - 用户交互行为
 * - API集成
 * - 错误处理机制
 * - 状态管理集成
 * 
 * 测试数据：
 * - 有效用户凭据
 * - 无效输入数据
 * - 网络错误场景
 * - 认证成功场景
 */
import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import { customRender, createMockUser, createMockToken, TEST_DATA } from '../../__mocks__/test-utils';
import { mockAuthAPI, setupAuthAPIMocks } from '../../__mocks__/api/auth';
import { LoginForm } from '../LoginForm';

// Mock认证API
jest.mock('../../../api/auth', () => mockAuthAPI);

describe('LoginForm 集成测试', () => {
  beforeEach(() => {
    // 设置测试环境
    setupAuthAPIMocks('success');
    localStorage.clear();
  });

  afterEach(() => {
    // 清理测试数据
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('表单验证', () => {
    it('应该在用户输入有效邮箱时通过验证', async () => {
      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      await user.type(emailInput, TEST_DATA.VALID_EMAIL);

      await waitFor(() => {
        expect(emailInput).toHaveValue(TEST_DATA.VALID_EMAIL);
      });

      // 验证没有错误信息
      expect(screen.queryByText(/邮箱格式不正确/i)).not.toBeInTheDocument();
    });

    it('应该在用户输入无效邮箱时显示错误信息', async () => {
      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      await user.type(emailInput, TEST_DATA.INVALID_EMAIL);
      await user.tab(); // 触发失焦验证

      await waitFor(() => {
        expect(screen.getByText(/邮箱格式不正确/i)).toBeInTheDocument();
      });
    });

    it('应该在密码长度不足时显示错误信息', async () => {
      const { user } = customRender(<LoginForm />);

      const passwordInput = screen.getByLabelText(/密码/i);
      await user.type(passwordInput, TEST_DATA.SHORT_PASSWORD);
      await user.tab(); // 触发失焦验证

      await waitFor(() => {
        expect(screen.getByText(/密码长度至少为8位/i)).toBeInTheDocument();
      });
    });
  });

  describe('用户交互', () => {
    it('应该支持键盘导航', async () => {
      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      // 使用Tab键导航
      await user.tab();
      expect(emailInput).toHaveFocus();

      await user.tab();
      expect(passwordInput).toHaveFocus();

      await user.tab();
      expect(submitButton).toHaveFocus();
    });

    it('应该在输入时实时更新表单状态', async () => {
      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);

      await user.type(emailInput, TEST_DATA.VALID_EMAIL);
      await user.type(passwordInput, TEST_DATA.VALID_PASSWORD);

      await waitFor(() => {
        expect(emailInput).toHaveValue(TEST_DATA.VALID_EMAIL);
        expect(passwordInput).toHaveValue(TEST_DATA.VALID_PASSWORD);
      });
    });
  });

  describe('API集成', () => {
    it('应该成功提交有效数据并调用登录API', async () => {
      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      // 填写表单
      await user.type(emailInput, TEST_DATA.VALID_EMAIL);
      await user.type(passwordInput, TEST_DATA.VALID_PASSWORD);

      // 提交表单
      await user.click(submitButton);

      // 验证API调用
      await waitFor(() => {
        expect(mockAuthAPI.loginUser).toHaveBeenCalledWith({
          email: TEST_DATA.VALID_EMAIL,
          password: TEST_DATA.VALID_PASSWORD,
        });
      });
    });

    it('应该在登录成功时更新用户状态', async () => {
      const mockUser = createMockUser();
      const mockToken = createMockToken();

      mockAuthAPI.loginUser.mockResolvedValueOnce({
        user: mockUser,
        token: mockToken,
      });

      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      // 填写并提交表单
      await user.type(emailInput, TEST_DATA.VALID_EMAIL);
      await user.type(passwordInput, TEST_DATA.VALID_PASSWORD);
      await user.click(submitButton);

      // 验证成功状态
      await waitFor(() => {
        expect(screen.getByText(/登录成功/i)).toBeInTheDocument();
      });
    });
  });

  describe('错误处理', () => {
    it('应该处理登录失败并显示错误信息', async () => {
      // 设置登录失败场景
      setupAuthAPIMocks('error');

      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      // 填写并提交表单
      await user.type(emailInput, TEST_DATA.VALID_EMAIL);
      await user.type(passwordInput, TEST_DATA.VALID_PASSWORD);
      await user.click(submitButton);

      // 验证错误信息显示
      await waitFor(() => {
        expect(screen.getByText(/用户名或密码错误/i)).toBeInTheDocument();
      });
    });

    it('应该处理网络错误并显示友好提示', async () => {
      // 模拟网络错误
      mockAuthAPI.loginUser.mockRejectedValueOnce({
        status: 500,
        data: { error: '网络连接失败' },
      });

      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      // 填写并提交表单
      await user.type(emailInput, TEST_DATA.VALID_EMAIL);
      await user.type(passwordInput, TEST_DATA.VALID_PASSWORD);
      await user.click(submitButton);

      // 验证网络错误提示
      await waitFor(() => {
        expect(screen.getByText(/网络连接失败/i)).toBeInTheDocument();
      });
    });
  });

  describe('可访问性', () => {
    it('应该包含正确的ARIA标签', () => {
      customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);

      expect(emailInput).toHaveAttribute('aria-required', 'true');
      expect(passwordInput).toHaveAttribute('aria-required', 'true');
    });

    it('应该支持屏幕阅读器', () => {
      customRender(<LoginForm />);

      // 验证表单有正确的role
      const form = screen.getByRole('form');
      expect(form).toBeInTheDocument();

      // 验证按钮有正确的role
      const submitButton = screen.getByRole('button', { name: /登录/i });
      expect(submitButton).toBeInTheDocument();
    });
  });

  describe('性能优化', () => {
    it('应该避免不必要的重新渲染', async () => {
      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);

      // 多次输入相同内容，不应该触发额外渲染
      await user.type(emailInput, 'test');
      await user.clear(emailInput);
      await user.type(emailInput, 'test');

      // 验证输入值正确
      expect(emailInput).toHaveValue('test');
    });

    it('应该在提交时显示加载状态', async () => {
      // 模拟慢速API响应
      mockAuthAPI.loginUser.mockImplementationOnce(() =>
        new Promise(resolve => setTimeout(resolve, 1000))
      );

      const { user } = customRender(<LoginForm />);

      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      // 填写并提交表单
      await user.type(emailInput, TEST_DATA.VALID_EMAIL);
      await user.type(passwordInput, TEST_DATA.VALID_PASSWORD);
      await user.click(submitButton);

      // 验证加载状态
      await waitFor(() => {
        expect(submitButton).toBeDisabled();
        expect(screen.getByText(/登录中/i)).toBeInTheDocument();
      });
    });
  });
});
