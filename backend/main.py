from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from constants import APP_TITLE, APP_VERSION, API_V1_PREFIX
from exceptions import http_exception_handler, validation_exception_handler
from routers import bookings
import uvicorn


@app.get("/")
async def read_root():
    return {"message": "Hello World"}

def create_app() -> FastAPI:
    app = FastAPI(title=APP_TITLE, version=APP_VERSION)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.add_exception_handler(HTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)

    # Routers registered in later steps
    from routers import admin, auth, bookings, health, services
    app.include_router(health.router)
    app.include_router(auth.router, prefix=API_V1_PREFIX)
    app.include_router(services.router, prefix=API_V1_PREFIX)
    app.include_router(bookings.router, prefix=API_V1_PREFIX)
    app.include_router(admin.router, prefix=API_V1_PREFIX)


    return app


app = create_app()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)