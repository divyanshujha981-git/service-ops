"""Admin-specific schemas."""
from pydantic import BaseModel

from schemas.user import UserRead


class UserListResponse(BaseModel):
    items: list[UserRead]
    total: int
    page: int
    page_size: int
    total_pages: int