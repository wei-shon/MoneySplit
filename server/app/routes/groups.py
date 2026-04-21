from datetime import datetime
from typing import Optional

from beanie import PydanticObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.deps import get_current_user
from app.models.group import Category, Expense, Group, Member, Share, SplitMethod
from app.models.user import User


router = APIRouter(dependencies=[Depends(get_current_user)])


# ------------------------------ Schemas ------------------------------
class ShareBody(BaseModel):
    memberId: str
    amount: float


class ExpenseBody(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    amount: float = Field(ge=0)
    category: Category
    payerId: str
    shares: list[ShareBody]
    splitMethod: SplitMethod
    date: str
    note: Optional[str] = None


class ExpensePatchBody(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=100)
    amount: Optional[float] = Field(default=None, ge=0)
    category: Optional[Category] = None
    payerId: Optional[str] = None
    shares: Optional[list[ShareBody]] = None
    splitMethod: Optional[SplitMethod] = None
    date: Optional[str] = None
    note: Optional[str] = None


class CreateGroupBody(BaseModel):
    name: str = Field(min_length=1, max_length=50)


class UpdateGroupBody(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=50)
    announcement: Optional[str] = Field(default=None, max_length=500)
    bannerColor: Optional[str] = Field(default=None, max_length=20)


class MemberBody(BaseModel):
    name: str = Field(min_length=1, max_length=30)


# ------------------------------ Helpers ------------------------------
async def _find_group(group_id: str, user_id: str) -> Group:
    try:
        oid = PydanticObjectId(group_id)
    except Exception:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="not found")
    g = await Group.find_one({"_id": oid, "userIds": user_id})
    if g is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="not found")
    return g


# ------------------------------ Groups ------------------------------
@router.get("")
async def list_groups(user: User = Depends(get_current_user)):
    user_id = str(user.id)
    groups = await Group.find({"userIds": user_id}).sort("-updatedAt").to_list()
    return {
        "groups": [
            {
                "id": str(g.id),
                "name": g.name,
                "announcement": g.announcement,
                "updatedAt": g.updatedAt.isoformat() if g.updatedAt else None,
            }
            for g in groups
        ]
    }


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_group(body: CreateGroupBody, user: User = Depends(get_current_user)):
    g = Group(
        name=body.name,
        announcement="",
        ownerId=str(user.id),
        userIds=[str(user.id)],
    )
    await g.insert()
    return {"group": g.to_public()}


@router.get("/{group_id}")
async def get_group(group_id: str, user: User = Depends(get_current_user)):
    g = await _find_group(group_id, str(user.id))
    return {"group": g.to_public()}


@router.patch("/{group_id}")
async def update_group(
    group_id: str, body: UpdateGroupBody, user: User = Depends(get_current_user)
):
    g = await _find_group(group_id, str(user.id))
    data = body.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(g, k, v)
    g.touch()
    await g.save()
    return {"group": g.to_public()}


@router.delete("/{group_id}")
async def delete_group(group_id: str, user: User = Depends(get_current_user)):
    g = await _find_group(group_id, str(user.id))
    if g.ownerId != str(user.id):
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="only owner can delete")
    await g.delete()
    return {"ok": True}


# ------------------------------ Members ------------------------------
@router.post("/{group_id}/members", status_code=status.HTTP_201_CREATED)
async def add_member(
    group_id: str, body: MemberBody, user: User = Depends(get_current_user)
):
    g = await _find_group(group_id, str(user.id))
    g.members.append(Member(name=body.name))
    g.touch()
    await g.save()
    return {"group": g.to_public()}


@router.patch("/{group_id}/members/{member_id}")
async def rename_member(
    group_id: str,
    member_id: str,
    body: MemberBody,
    user: User = Depends(get_current_user),
):
    g = await _find_group(group_id, str(user.id))
    for m in g.members:
        if m.id == member_id:
            m.name = body.name
            break
    else:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="member not found")
    g.touch()
    await g.save()
    return {"group": g.to_public()}


@router.delete("/{group_id}/members/{member_id}")
async def remove_member(
    group_id: str, member_id: str, user: User = Depends(get_current_user)
):
    g = await _find_group(group_id, str(user.id))
    before = len(g.members)
    g.members = [m for m in g.members if m.id != member_id]
    if len(g.members) == before:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="member not found")

    # 移除相關支出
    g.expenses = [
        e
        for e in g.expenses
        if e.payerId != member_id and all(s.memberId != member_id for s in e.shares)
    ]
    g.touch()
    await g.save()
    return {"group": g.to_public()}


# ------------------------------ Expenses ------------------------------
def _to_expense(body: ExpenseBody) -> Expense:
    return Expense(
        title=body.title,
        amount=body.amount,
        category=body.category,
        payerId=body.payerId,
        shares=[Share(memberId=s.memberId, amount=s.amount) for s in body.shares],
        splitMethod=body.splitMethod,
        date=body.date,
        note=body.note,
    )


@router.post("/{group_id}/expenses", status_code=status.HTTP_201_CREATED)
async def add_expense(
    group_id: str, body: ExpenseBody, user: User = Depends(get_current_user)
):
    g = await _find_group(group_id, str(user.id))
    g.expenses.append(_to_expense(body))
    g.touch()
    await g.save()
    return {"group": g.to_public()}


@router.patch("/{group_id}/expenses/{expense_id}")
async def update_expense(
    group_id: str,
    expense_id: str,
    body: ExpensePatchBody,
    user: User = Depends(get_current_user),
):
    g = await _find_group(group_id, str(user.id))
    target = next((e for e in g.expenses if e.id == expense_id), None)
    if target is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="expense not found")

    data = body.model_dump(exclude_unset=True)
    if "shares" in data and data["shares"] is not None:
        data["shares"] = [Share(**s) for s in data["shares"]]
    for k, v in data.items():
        setattr(target, k, v)
    target.updatedAt = datetime.utcnow()
    g.touch()
    await g.save()
    return {"group": g.to_public()}


@router.delete("/{group_id}/expenses/{expense_id}")
async def delete_expense(
    group_id: str, expense_id: str, user: User = Depends(get_current_user)
):
    g = await _find_group(group_id, str(user.id))
    before = len(g.expenses)
    g.expenses = [e for e in g.expenses if e.id != expense_id]
    if len(g.expenses) == before:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="expense not found")
    g.touch()
    await g.save()
    return {"group": g.to_public()}


# ------------------------------ Join by invite ------------------------------
@router.post("/join/{invite_token}")
async def join_group(invite_token: str, user: User = Depends(get_current_user)):
    g = await Group.find_one(Group.inviteToken == invite_token)
    if g is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="invite not found")
    uid = str(user.id)
    if uid not in g.userIds:
        g.userIds.append(uid)
        g.touch()
        await g.save()
    return {"group": g.to_public()}
