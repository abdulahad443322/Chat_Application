
from pydantic import BaseModel, EmailStr

from datetime import datetime
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr

    class Config:
        from_attributes = True
        
        

class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str

class MessageCreate(BaseModel):
    message: str
    receiver_id: int | None = None
    channel_id: int | None = None


class MessageResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int | None
    channel_id: int | None
    message: str
    created_at: datetime

    class Config:
        from_attributes = True
        

class ChannelCreate(BaseModel):
    channel_name: str

class ChannelResponse(BaseModel):
    id: int
    channel_name: str
    created_by: int
    created_at: datetime

    class Config:
        from_attributes = True        
        


class ChannelMemberResponse(BaseModel):
    id: int
    user_id: int
    channel_id: int
    joined_at: datetime

    class Config:
        from_attributes = True


class ChannelInvitationCreate(BaseModel):
    invited_user_id: int


class ChannelInvitationResponse(BaseModel):
    id: int
    channel_id: int
    invited_by: int
    invited_user_id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
