import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from '../LoginForm';

// 模拟用户事件
const user = userEvent.setup();

// 测试数据
const mockOnSubmit = jest.fn();
const defaultProps = {
  onSubmit: mockOnSubmit,
  isLoading: false,
};

// 测试用例描述
describe('LoginForm', () => {
  // 每个测试前重置模拟函数
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 渲染测试
  describe('渲染测试', () => {
    it('应该正确渲染登录表单', () => {
      render(<LoginForm {...defaultProps} />);

      // 检查标题和描述
      expect(screen.getByText('登录账户')).toBeInTheDocument();
      expect(screen.getByText('欢迎使用AI写作助手')).toBeInTheDocument();

      // 检查表单元素
      expect(screen.getByLabelText(/邮箱地址/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/密码/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '登录' })).toBeInTheDocument();

      // 检查链接
      expect(screen.getByText('忘记密码？')).toBeInTheDocument();
      expect(screen.getByText('注册账户')).toBeInTheDocument();
    });

    it('应该正确渲染加载状态', () => {
      render(<LoginForm {...defaultProps} isLoading={true} />);

      const submitButton = screen.getByRole('button', { name: '登录中...' });
      expect(submitButton).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });
  });

  // 表单验证测试
  describe('表单验证测试', () => {
    it('应该验证邮箱格式', async () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 输入无效邮箱
      await user.type(emailInput, 'invalid-email');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      // 检查错误信息
      await waitFor(() => {
        expect(screen.getByText('请输入有效的邮箱地址')).toBeInTheDocument();
      });

      // 验证onSubmit没有被调用
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('应该验证密码长度', async () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 输入有效邮箱和短密码
      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, '123');
      await user.click(submitButton);

      // 检查错误信息
      await waitFor(() => {
        expect(screen.getByText('密码至少6位')).toBeInTheDocument();
      });

      // 验证onSubmit没有被调用
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('应该验证必填字段', async () => {
      render(<LoginForm {...defaultProps} />);

      const submitButton = screen.getByRole('button', { name: '登录' });
      await user.click(submitButton);

      // 检查HTML5验证错误
      await waitFor(() => {
        const emailInput = screen.getByLabelText(/邮箱地址/i) as HTMLInputElement;
        const passwordInput = screen.getByLabelText(/密码/i) as HTMLInputElement;

        expect(emailInput.validity.valid).toBe(false);
        expect(passwordInput.validity.valid).toBe(false);
      });

      // 验证onSubmit没有被调用
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  // 用户交互测试
  describe('用户交互测试', () => {
    it('应该正确处理有效的表单提交', async () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 输入有效数据
      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      // 验证onSubmit被正确调用
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
        });
      });
    });

    it('应该在加载状态下禁用表单', async () => {
      render(<LoginForm {...defaultProps} isLoading={true} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录中...' });

      // 验证表单元素被禁用
      expect(emailInput).toBeDisabled();
      expect(passwordInput).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });

    it('应该清除输入框内容', async () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);

      // 输入内容
      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');

      // 验证内容已输入
      expect(emailInput).toHaveValue('test@example.com');
      expect(passwordInput).toHaveValue('password123');

      // 清除内容
      await user.clear(emailInput);
      await user.clear(passwordInput);

      // 验证内容已清除
      expect(emailInput).toHaveValue('');
      expect(passwordInput).toHaveValue('');
    });
  });

  // 错误处理测试
  describe('错误处理测试', () => {
    it('应该显示提交错误信息', async () => {
      const errorMessage = '登录失败，请检查邮箱和密码';
      mockOnSubmit.mockRejectedValueOnce(new Error(errorMessage));

      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 提交表单
      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      // 验证错误信息显示
      await waitFor(() => {
        expect(screen.getByText('登录失败')).toBeInTheDocument();
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });

    it('应该处理未知错误', async () => {
      mockOnSubmit.mockRejectedValueOnce('Unknown error');

      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 提交表单
      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      // 验证默认错误信息显示
      await waitFor(() => {
        expect(screen.getByText('登录失败，请重试')).toBeInTheDocument();
      });
    });
  });

  // 可访问性测试
  describe('可访问性测试', () => {
    it('应该支持键盘导航', async () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 使用Tab键导航
      emailInput.focus();
      expect(emailInput).toHaveFocus();

      await user.tab();
      expect(passwordInput).toHaveFocus();

      await user.tab();
      expect(submitButton).toHaveFocus();
    });

    it('应该支持Enter键提交表单', async () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);

      // 输入有效数据
      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');

      // 在密码输入框中按Enter键
      fireEvent.keyDown(passwordInput, { key: 'Enter', code: 'Enter' });

      // 验证表单被提交
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
        });
      });
    });

    it('应该包含正确的ARIA属性', () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 验证ARIA属性
      expect(emailInput).toHaveAttribute('type', 'email');
      expect(emailInput).toHaveAttribute('required');
      expect(emailInput).toHaveAttribute('autoComplete', 'email');

      expect(passwordInput).toHaveAttribute('type', 'password');
      expect(passwordInput).toHaveAttribute('required');
      expect(passwordInput).toHaveAttribute('autoComplete', 'current-password');

      expect(submitButton).toHaveAttribute('type', 'submit');
    });
  });

  // 样式测试
  describe('样式测试', () => {
    it('应该在验证错误时显示红色边框', async () => {
      render(<LoginForm {...defaultProps} />);

      const emailInput = screen.getByLabelText(/邮箱地址/i);
      const submitButton = screen.getByRole('button', { name: '登录' });

      // 提交无效表单
      await user.click(submitButton);

      // 验证错误样式
      await waitFor(() => {
        expect(emailInput).toHaveClass('border-red-300');
      });
    });

    it('应该在加载状态下显示禁用样式', () => {
      render(<LoginForm {...defaultProps} isLoading={true} />);

      const submitButton = screen.getByRole('button', { name: '登录中...' });

      // 验证禁用样式
      expect(submitButton).toHaveClass('disabled:opacity-50');
      expect(submitButton).toHaveClass('disabled:cursor-not-allowed');
    });
  });
});
