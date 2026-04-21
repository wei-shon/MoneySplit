from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field

from app.core.deps import get_current_user
from app.core.security import create_token, hash_password, verify_password
from app.models.group import Group, Member
from app.models.user import User


router = APIRouter()


class RegisterBody(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1, max_length=30)


class LoginBody(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


def _public_user(u: User) -> dict:
    return {
        "id": str(u.id),
        "email": u.email,
        "name": u.name,
        "avatarSeed": u.avatarSeed,
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(body: RegisterBody):
    email = body.email.lower()
    existing = await User.find_one(User.email == email)
    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, detail="此 email 已被註冊")

    user = User(
        email=email,
        name=body.name,
        passwordHash=hash_password(body.password),
    )
    await user.insert()

    group = Group(
        name=f"{body.name} 的群組",
        announcement="歡迎加入 MoneySplit！點擊右上角可以編輯群組資訊。",
        ownerId=str(user.id),
        userIds=[str(user.id)],
        members=[Member(name=body.name, avatarSeed=user.avatarSeed, userId=str(user.id))],
    )
    await group.insert()

    return {
        "token": create_token(str(user.id)),
        "user": _public_user(user),
        "defaultGroupId": str(group.id),
    }


@router.post("/login")
async def login(body: LoginBody):
    user = await User.find_one(User.email == body.email.lower())
    if not user or not verify_password(body.password, user.passwordHash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="email 或密碼錯誤")
    return {"token": create_token(str(user.id)), "user": _public_user(user)}


@router.get("/me")
async def me(user: User = Depends(get_current_user)):
    return {"user": _public_user(user)}
