from datetime import datetime
from typing import Optional
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
import bcrypt

Base = declarative_base()


class User(Base):
    """
    用户数据模型
    
    包含用户的基本信息、认证信息和时间戳
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, comment="用户ID")
    username = Column(String(50), unique=True, index=True, nullable=False, comment="用户名")
    email = Column(String(100), unique=True, index=True, nullable=False, comment="邮箱地址")
    hashed_password = Column(String(255), nullable=False, comment="加密后的密码")
    is_active = Column(Boolean, default=True, comment="账户是否激活")
    is_verified = Column(Boolean, default=False, comment="邮箱是否验证")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="创建时间")
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), comment="更新时间")
    last_login = Column(DateTime(timezone=True), nullable=True, comment="最后登录时间")

    def __init__(self, username: str, email: str, password: str) -> None:
        """
        初始化用户对象
        
        Args:
            username: 用户名
            email: 邮箱地址
            password: 明文密码（将被加密存储）
        """
        self.username = username
        self.email = email
        self.hashed_password = self._hash_password(password)

    def _hash_password(self, password: str) -> str:
        """
        使用bcrypt加密密码
        
        Args:
            password: 明文密码
            
        Returns:
            加密后的密码哈希值
        """
        salt = bcrypt.gensalt()
        return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

    def verify_password(self, password: str) -> bool:
        """
        验证密码是否正确
        
        Args:
            password: 待验证的明文密码
            
        Returns:
            密码是否正确
        """
        return bcrypt.checkpw(password.encode('utf-8'), self.hashed_password.encode('utf-8'))

    def update_last_login(self) -> None:
        """更新最后登录时间"""
        self.last_login = datetime.utcnow()

    def to_dict(self) -> dict:
        """
        将用户对象转换为字典（不包含敏感信息）
        
        Returns:
            用户信息字典
        """
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "is_active": self.is_active,
            "is_verified": self.is_verified,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "last_login": self.last_login.isoformat() if self.last_login else None,
        }
