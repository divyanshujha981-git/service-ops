from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from config import settings
from constants import ADMIN_ROLES, ErrorCode
from database import get_db
from helpers import decode_jwt_token
from models import User

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if creds is None:
        raise HTTPException(401, "Missing bearer token",
                            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value})
    try:
        payload = decode_jwt_token(creds.credentials, settings.JWT_SECRET_KEY,
                                   algorithms=[settings.JWT_ALGORITHM])
    except ValueError as exc:
        raise HTTPException(401, str(exc),
                            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value}) from exc
    if payload.get("type") != "access":
        raise HTTPException(401, "Invalid token type",
                            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value})
    user = db.get(User, int(payload["sub"]))
    if not user or not user.is_active:
        raise HTTPException(401, "User inactive or not found",
                            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value})
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role not in ADMIN_ROLES:
        raise HTTPException(403, "Admin privileges required",
                            headers={"X-Error-Code": ErrorCode.FORBIDDEN.value})
    return user