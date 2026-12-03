from database import SessionLocal
from models import User
from helpers import hash_password
from constants import UserRole


def reset_password():
    db = SessionLocal()
    email = "admin@bookingsystem.com"  # Change this to the exact email in your DB
    new_password = "password123"  # This will be your new password

    print(f"Looking for user: {email}...")
    user = db.query(User).filter(User.email == email).first()

    if user:
        # Overwrite the old hash with a new one
        user.hashed_password = hash_password(new_password)
        user.role = UserRole.ADMIN  # Make sure they are an admin
        user.is_active = True
        db.commit()
        print(f"✅ Success! Password for {email} has been reset to '{new_password}'.")
        print("You can now log in with this new password.")
    else:
        print(f"❌ User {email} not found in the database. Check the spelling.")

    db.close()


if __name__ == "__main__":
    reset_password()