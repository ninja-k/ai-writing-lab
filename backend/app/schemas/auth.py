from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, validator
import re


class UserRegisterRequest(BaseModel):
    """
    用户注册请求模型
    """
    username: str
    email: EmailStr
    password: str

    @validator('username')
    def validate_username(cls, v: str) -> str:
        """
        验证用户名格式
        
        Args:
            v: 用户名
            
        Returns:
            验证后的用户名
            
        Raises:
            ValueError: 用户名格式不正确
        """
        if len(v) < 3:
            raise ValueError('用户名至少3个字符')
        if len(v) > 20:
            raise ValueError('用户名最多20个字符')
        if not re.match(r'^[a-zA-Z0-9_]+$', v):
            raise ValueError('用户名只能包含字母、数字和下划线')
        return v

    @validator('password')
    def validate_password(cls, v: str) -> str:
        """
        验证密码强度
        
        Args:
            v: 密码
            
        Returns:
            验证后的密码
            
        Raises:
            ValueError: 密码强度不足
        """
        if len(v) < 8:
            raise ValueError('密码至少8位')
        if not re.match(r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)', v):
            raise ValueError('密码必须包含大小写字母和数字')
        return v


class UserLoginRequest(BaseModel):
    """
    用户登录请求模型
    """
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """
    用户信息响应模型
    """
    id: int
    username: str
    email: str
    is_active: bool
    is_verified: bool
    created_at: Optional[datetime]
    updated_at: Optional[datetime]
    last_login: Optional[datetime]

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """
    JWT令牌响应模型
    """
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


class ErrorResponse(BaseModel):
    """
    错误响应模型
    """
    error: str
    message: str
    status_code: int
