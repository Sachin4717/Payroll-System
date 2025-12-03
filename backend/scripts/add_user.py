import redis, json, sys
from passlib.context import CryptContext

# Usage: python add_user.py email password [role]
if len(sys.argv) < 3:
    print("Usage: add_user.py <email> <password> [role]")
    sys.exit(1)

email = sys.argv[1]
password = sys.argv[2]
role = sys.argv[3] if len(sys.argv) > 3 else "employee"

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
hashed = pwd_context.hash(password)

r = redis.Redis(host='localhost', port=6379, decode_responses=True)
key = f"user:{email}"
user_data = {
    "email": email,
    "password": hashed,
    "role": role
}

r.set(key, json.dumps(user_data))
print(f"Wrote Redis key: {key}")
print(json.dumps(user_data, indent=2))
