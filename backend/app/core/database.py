from urllib.parse import parse_qs, urlparse, urlunparse
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from app.core.config import settings

LOCAL_DB_HOSTS = {"localhost", "127.0.0.1", "::1", "postgres", "db"}


def get_async_db_url_and_connect_args(url: str) -> tuple[str, dict]:
    """Convert a PostgreSQL URL to postgresql+asyncpg:// and resolve connect_args.

    asyncpg rejects query params like sslmode in the URL, so strip query params
    and pass the resolved ssl setting (and pooler options) via connect_args.
    """
    parsed = urlparse(url)
    query_params = parse_qs(parsed.query)
    sslmode = (query_params.get("sslmode", [""])[0] or "").lower()
    host = (parsed.hostname or "").lower()

    if sslmode in {"disable", "false", "0"}:
        ssl_arg: object = False
    elif sslmode in {"require", "verify-ca", "verify-full", "true", "1"}:
        ssl_arg = "require" if sslmode == "require" else True
    elif host in LOCAL_DB_HOSTS:
        ssl_arg = False
    else:
        # Remote managed Postgres providers (e.g., Neon) require TLS by default.
        ssl_arg = True

    connect_args: dict = {
        "ssl": ssl_arg,
        "command_timeout": 30,
        "timeout": 30,
    }
    if "-pooler." in host:
        connect_args["statement_cache_size"] = 0

    clean_url = urlunparse((
        "postgresql+asyncpg",
        parsed.netloc,
        parsed.path,
        "",  # params
        "",  # query
        "",  # fragment
    ))
    return clean_url, connect_args


def get_async_db_url_and_ssl(url: str) -> tuple[str, object]:
    clean_url, connect_args = get_async_db_url_and_connect_args(url)
    return clean_url, connect_args["ssl"]


db_url, db_connect_args = get_async_db_url_and_connect_args(settings.DATABASE_URL)

engine = create_async_engine(
    db_url,
    pool_size=5,
    max_overflow=2,
    pool_recycle=1800,
    pool_pre_ping=True,
    connect_args=db_connect_args,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

Base = declarative_base()


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
