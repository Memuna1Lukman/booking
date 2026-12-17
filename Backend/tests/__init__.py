"""Test bootstrap values used before importing the database-backed modules.

The route tests use database stubs, so they must not require a developer's
database credentials just to import SQLAlchemy models.
"""

import os


os.environ.setdefault("DATABASE_HOSTNAME", "localhost")
os.environ.setdefault("DATABASE_PORT", "5432")
os.environ.setdefault("DATABASE_NAME", "booking_test")
os.environ.setdefault("DATABASE_USERNAME", "postgres")
os.environ.setdefault("DATABASE_PASSWORD", "test-only")
os.environ.setdefault("SECRET_KEY", "test-only-secret-key")
os.environ.setdefault("ALGORITHM", "HS256")
os.environ.setdefault("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
