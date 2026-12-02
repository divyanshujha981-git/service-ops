from fastapi import Query

from constants import DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE
from helpers import normalize_pagination


def pagination(
    page: int = Query(DEFAULT_PAGE_NUMBER, ge=1),
    page_size: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=MAX_PAGE_SIZE),
) -> tuple[int, int, int]:
    return normalize_pagination(page, page_size)