"""Authentication endpoints."""
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from config import settings
from constants import ErrorCode, JWT_TOKEN_TYPE_REFRESH, TOKEN_TYPE_BEARER, UserRole
from database import get_db
from dependencies.auth import get_current_user
from helpers import (
    create_access_token,
    create_refresh_token,
    decode_jwt_token,
    hash_password,
    hash_token,
    normalize_email,
    validate_password_strength,
    verify_password,
)
from models import RefreshToken, User
from schemas.auth import (
    LoginRequest,
    LogoutRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
)
from schemas.user import UserRead, UserSummary

router = APIRouter(prefix="/auth", tags=["Auth"])


def _issue_tokens(db: Session, user: User) -> tuple[str, str, int]:
    """Create access+refresh tokens, persist refresh hash, return (access, refresh, expires_in)."""
    access = create_access_token(
        subject=user.id,
        role=user.role,
        secret_key=settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    raw_refresh, refresh_hash, expires_at = create_refresh_token(
        subject=user.id,
        secret_key=settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
        expires_delta=timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )
    db.add(RefreshToken(
        user_id=user.id,
        token_hash=refresh_hash,
        expires_at=expires_at,
        is_revoked=False,
    ))
    db.commit()
    return access, raw_refresh, settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> User:
    email = normalize_email(payload.email)

    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Email already registered",
            headers={"X-Error-Code": ErrorCode.CONFLICT.value},
        )

    ok, reason = validate_password_strength(payload.password)
    if not ok:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            reason,
            headers={"X-Error-Code": ErrorCode.VALIDATION_ERROR.value},
        )

    user = User(
        email=email,
        full_name=payload.full_name.strip(),
        phone=payload.phone,
        hashed_password=hash_password(payload.password),
        role=UserRole.CUSTOMER,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    user.created_at = user.created_at or datetime.now(timezone.utc)
    user.updated_at = user.updated_at or datetime.now(timezone.utc)
    return user


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    email = normalize_email(payload.email)
    user = db.scalar(select(User).where(User.email == email))

    if user is None or not user.is_active or not verify_password(
        payload.password, user.hashed_password
    ):
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Invalid email or password",
            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value},
        )

    access, refresh, expires_in = _issue_tokens(db, user)
    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        token_type=TOKEN_TYPE_BEARER,
        expires_in=expires_in,
        user=UserSummary.model_validate(user),
    )


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user


@router.post("/refresh", response_model=TokenResponse)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)) -> TokenResponse:
    try:
        decoded = decode_jwt_token(
            payload.refresh_token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except ValueError as exc:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            str(exc),
            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value},
        ) from exc

    if decoded.get("type") != JWT_TOKEN_TYPE_REFRESH:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Invalid token type",
            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value},
        )

    token_hash = hash_token(payload.refresh_token)
    stored = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    if (
        stored is None
        or stored.is_revoked
        or stored.expires_at < datetime.now(timezone.utc)
    ):
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Refresh token invalid or revoked",
            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value},
        )

    user = db.get(User, stored.user_id)
    if user is None or not user.is_active:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "User inactive or not found",
            headers={"X-Error-Code": ErrorCode.UNAUTHORIZED.value},
        )

    # Rotate: revoke old, issue new
    stored.is_revoked = True
    access, new_refresh, expires_in = _issue_tokens(db, user)
    return TokenResponse(
        access_token=access,
        refresh_token=new_refresh,
        token_type=TOKEN_TYPE_BEARER,
        expires_in=expires_in,
        user=UserSummary.model_validate(user),
    )


@router.post("/logout", response_model=MessageResponse)
def logout(
    payload: LogoutRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    token_hash = hash_token(payload.refresh_token)
    stored = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    if stored and stored.user_id == current_user.id and not stored.is_revoked:
        stored.is_revoked = True
        db.commit()
    return MessageResponse(message="Successfully logged out.")