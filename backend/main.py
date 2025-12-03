from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.responses import RedirectResponse
import os
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import redis
import json
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import os

# --- CONFIG ---
SECRET_KEY = os.environ.get("SECRET_KEY", "supersecretkey") # In production, use .env
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 300
REDIS_HOST = os.environ.get("REDIS_HOST", "localhost")
REDIS_PORT = int(os.environ.get("REDIS_PORT", 6379))

FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:5173")

# --- APP SETUP ---
app = FastAPI(title="Salary & Expense MVP")

# CORS for React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database
try:
    r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0, decode_responses=True)
    # Try pinging to verify connection
    r.ping()
    print(f"Connected to Redis at {REDIS_HOST}:{REDIS_PORT}")
except Exception:
    # Fallback to fakeredis for local development when no Redis server is available
    try:
        import fakeredis
        r = fakeredis.FakeStrictRedis(decode_responses=True)
        print("WARNING: Redis not available; using fakeredis in-memory fallback.")
    except Exception:
        # If fakeredis is not installed or fails, re-raise the original error
        raise

# Security
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# --- MODELS ---
class User(BaseModel):
    email: EmailStr
    role: str = "employee" # 'admin' or 'employee'
    password: str

class UserResponse(BaseModel):
    email: EmailStr
    role: str

class SalarySlip(BaseModel):
    id: Optional[str] = None
    email: EmailStr
    amount: float
    month: str
    date_created: str = datetime.utcnow().isoformat()

class Expense(BaseModel):
    id: Optional[str] = None
    email: Optional[str] = None
    description: str
    amount: float
    date: str
    status: str = "Pending"

# --- HELPERS ---
def get_password_hash(password):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user_json = r.get(f"user:{email}")
    if user_json is None:
        raise HTTPException(status_code=404, detail="User not found")
    return json.loads(user_json)

# --- SEEDING (ON STARTUP) ---
@app.on_event("startup")
def seed_demo_user():
    email = "hire-me@anshumat.org"
    if not r.exists(f"user:{email}"):
        hashed_pw = get_password_hash("HireMe@2025!")
        user_data = {
            "email": email,
            "password": hashed_pw,
            "role": "admin" # Setting as Admin for demo purposes
        }
        r.set(f"user:{email}", json.dumps(user_data))
        print(f"Seeded user: {email}")

# --- AUTH ENDPOINTS ---
@app.post("/auth/signup")
def signup(user: User):
    if r.exists(f"user:{user.email}"):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user.password = get_password_hash(user.password)
    r.set(f"user:{user.email}", json.dumps(user.dict()))
    return {"message": "User created successfully"}

@app.post("/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user_json = r.get(f"user:{form_data.username}")
    if not user_json:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    user = json.loads(user_json)
    if not verify_password(form_data.password, user['password']):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user['email'], "role": user['role']})
    return {"access_token": access_token, "token_type": "bearer", "role": user['role']}

@app.get("/auth/me", response_model=UserResponse)
def read_users_me(current_user: dict = Depends(get_current_user)):
    return {"email": current_user['email'], "role": current_user['role']}

# --- ADMIN ENDPOINTS (Salary) ---
@app.post("/salary-slip")
def create_salary_slip(slip: SalarySlip, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")
    
    slip.id = str(uuid.uuid4())
    # Save slip
    r.set(f"salary:{slip.id}", json.dumps(slip.dict()))
    # Index by user for easy retrieval
    r.lpush(f"user_salaries:{slip.email}", slip.id)
    return {"message": "Salary slip created", "id": slip.id}

@app.put("/salary-slip/{id}")
def update_salary_slip(id: str, slip_update: SalarySlip, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")
    
    if not r.exists(f"salary:{id}"):
        raise HTTPException(status_code=404, detail="Slip not found")
    
    # Update existing ID
    slip_update.id = id
    r.set(f"salary:{id}", json.dumps(slip_update.dict()))
    return {"message": "Salary slip updated"}

# --- EMPLOYEE ENDPOINTS (Salary View & Expense) ---
@app.get("/salary-slip", response_model=List[SalarySlip])
def view_my_salaries(current_user: dict = Depends(get_current_user)):
    # Get list of IDs
    ids = r.lrange(f"user_salaries:{current_user['email']}", 0, -1)
    salaries = []
    for sid in ids:
        data = r.get(f"salary:{sid}")
        if data:
            salaries.append(json.loads(data))
    return salaries

@app.post("/expense")
def submit_expense(expense: Expense, current_user: dict = Depends(get_current_user)):
    expense.id = str(uuid.uuid4())
    expense.email = current_user['email']
    
    # Save expense
    r.set(f"expense:{expense.id}", json.dumps(expense.dict()))
    # Index by user
    r.lpush(f"user_expenses:{current_user['email']}", expense.id)
    return {"message": "Expense submitted"}

@app.get("/expense", response_model=List[Expense])
def view_my_expenses(current_user: dict = Depends(get_current_user)):
    ids = r.lrange(f"user_expenses:{current_user['email']}", 0, -1)
    expenses = []
    for eid in ids:
        data = r.get(f"expense:{eid}")
        if data:
            expenses.append(json.loads(data))
    return expenses

# BONUS: Admin View all Expenses (optional logic)
@app.get("/admin/expenses", response_model=List[Expense])
def view_all_expenses(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")
    # Scan for all expense keys (Not efficient for huge DB, but fine for MVP)
    keys = r.keys("expense:*")
    expenses = []
    for key in keys:
        data = r.get(key)
        if data:
            expenses.append(json.loads(data))
    return expenses


# Root route: redirect to frontend UI (helps when user browses backend root)
@app.get("/")
def root():
    # Redirect to the frontend dev server by default; can be changed via FRONTEND_URL env var
    return RedirectResponse(url=FRONTEND_URL)


@app.get("/")
def root():
    return {"message": "Backend is running!"}
