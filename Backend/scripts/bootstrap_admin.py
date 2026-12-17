"""Create the first administrator from environment variables or prompts.

Run from the Backend directory after applying migrations. This command is
intended for an operator with direct database access; it is not an HTTP route.
"""

from __future__ import annotations

import argparse
import getpass
import os
import sys

from pydantic import EmailStr, TypeAdapter, ValidationError

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "raw"))

from database import SessionLocal  # noqa: E402
from models import Users  # noqa: E402
from utils import get_password_hash  # noqa: E402


def required_value(name: str, prompt: str, secret: bool = False) -> str:
    value = os.getenv(name, "").strip()
    if value:
        return value
    return (getpass.getpass(prompt) if secret else input(prompt)).strip()


def main() -> int:
    parser = argparse.ArgumentParser(description="Create or promote a booking administrator")
    parser.add_argument(
        "--promote-existing",
        action="store_true",
        help="allow promoting an existing non-admin account; otherwise bootstrap only when no admin exists",
    )
    args = parser.parse_args()

    email = required_value("ADMIN_BOOTSTRAP_EMAIL", "Admin email: ").lower()
    username = required_value("ADMIN_BOOTSTRAP_USERNAME", "Admin username: ")
    password = required_value("ADMIN_BOOTSTRAP_PASSWORD", "Admin password: ", secret=True)

    try:
        email = str(TypeAdapter(EmailStr).validate_python(email))
    except ValidationError as error:
        raise SystemExit(f"Invalid admin email: {error.errors()[0]['msg']}")
    if len(username) < 3:
        raise SystemExit("Admin username must be at least 3 characters.")
    if len(password) < 6:
        raise SystemExit("Admin password must be at least 6 characters.")

    db = SessionLocal()
    try:
        if db.query(Users).filter(Users.is_admin.is_(True)).first() and not args.promote_existing:
            raise SystemExit("An administrator already exists. Re-run with --promote-existing only when intentional.")

        by_email = db.query(Users).filter(Users.email == email).with_for_update().first()
        by_username = db.query(Users).filter(Users.username == username).with_for_update().first()
        if by_email is not None and by_username is not None and by_email.id != by_username.id:
            raise SystemExit("The email and username belong to different accounts; no changes were made.")
        user = by_email or by_username
        if user is None:
            user = Users(username=username, email=email)
            db.add(user)
        else:
            user.email = email
            user.username = username

        user.password = get_password_hash(password)
        user.is_admin = True
        db.commit()
        db.refresh(user)
        print(f"Administrator ready: {user.email} ({user.username})")
        return 0
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(main())
