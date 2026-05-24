import os
import random
import bcrypt
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from dotenv import load_dotenv

from database import execute_query
from storage import upload_base64_file

load_dotenv()

app = FastAPI(title="E-Citizen Backend API")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    print("Initializing database tables...")
    try:
        # Create users table
        execute_query("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                role VARCHAR(50) DEFAULT 'admin',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Insert default admin user if not exists
        execute_query("""
            INSERT IGNORE INTO users (full_name, email, password_hash, role) 
            VALUES ('LAADNANI', 'mostaphaladni3@gmail.com', 'hashed_password_here', 'admin')
        """)

        # Create complaints table
        execute_query("""
            CREATE TABLE IF NOT EXISTS complaints (
                id INT AUTO_INCREMENT PRIMARY KEY,
                reference_number VARCHAR(50) NOT NULL UNIQUE,
                full_name VARCHAR(255) NOT NULL,
                cin VARCHAR(50) NOT NULL,
                phone VARCHAR(50) NOT NULL,
                email VARCHAR(255) NOT NULL,
                complaint_type VARCHAR(255) NOT NULL,
                ministry VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                status VARCHAR(50) DEFAULT 'submitted',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Create attachments table
        execute_query("""
            CREATE TABLE IF NOT EXISTS complaint_attachments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                complaint_id INT NOT NULL,
                file_name VARCHAR(255) NOT NULL,
                file_url VARCHAR(1000) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
            )
        """)
        print("Database tables initialized successfully.")
    except Exception as e:
        print(f"Failed to initialize database tables: {e}")

# Pydantic Schemas
class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    full_name: str
    email: str
    role: str

class FileAttachment(BaseModel):
    name: str
    base64: str

class ComplaintSubmitRequest(BaseModel):
    fullName: str
    cin: str
    phone: str
    email: EmailStr
    compType: str
    ministry: str
    description: str
    referenceNumber: Optional[str] = None
    pdf: Optional[FileAttachment] = None
    files: List[FileAttachment] = []

class ComplaintSubmitResponse(BaseModel):
    success: bool
    reference_number: str
    complaint_id: int

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/auth/login", response_model=LoginResponse)
def login(req: LoginRequest):
    query = "SELECT full_name, email, password_hash, role FROM users WHERE email = %s"
    result = execute_query(query, (req.email,), is_select=True)
    
    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
        
    user = result[0]
    db_hash = user['password_hash']
    
    # Verify password
    # Support both raw/seeded values (for development/testing) and safe hashed bcrypt values
    is_valid = False
    if db_hash == req.password:
        is_valid = True
    elif db_hash == "hashed_password_here" and req.password == "admin":
        # Fallback helper for default seeded admin user
        is_valid = True
    else:
        try:
            # Check bcrypt
            if bcrypt.checkpw(req.password.encode('utf-8'), db_hash.encode('utf-8')):
                is_valid = True
        except Exception:
            is_valid = False
            
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
        
    return LoginResponse(
        success=True,
        full_name=user['full_name'],
        email=user['email'],
        role=user['role']
    )

@app.post("/complaints/submit", response_model=ComplaintSubmitResponse)
def submit_complaint(req: ComplaintSubmitRequest):
    # 1. Resolve reference number
    reference_number = None
    if req.referenceNumber:
        # Validate uniqueness of pre-generated reference number
        check_query = "SELECT id FROM complaints WHERE reference_number = %s"
        coll = execute_query(check_query, (req.referenceNumber,), is_select=True)
        if coll:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reference number already exists"
            )
        reference_number = req.referenceNumber
    else:
        # Generate on the backend
        for _ in range(10): # Retry up to 10 times in case of collision
            rand_val = str(random.randint(1000, 9999))
            candidate_ref = f"CIT-2026-{rand_val}"
            
            # Check collision
            check_query = "SELECT id FROM complaints WHERE reference_number = %s"
            coll = execute_query(check_query, (candidate_ref,), is_select=True)
            if not coll:
                reference_number = candidate_ref
                break
                
        if not reference_number:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate a unique reference number"
            )

        
    # 2. Insert complaint record into Aiven MySQL
    insert_query = """
        INSERT INTO complaints (
            reference_number, full_name, cin, phone, email, 
            complaint_type, ministry, description, status
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
    """
    params = (
        reference_number,
        req.fullName,
        req.cin,
        req.phone,
        req.email,
        req.compType,
        req.ministry,
        req.description,
        "submitted"
    )
    
    try:
        complaint_id = execute_query(insert_query, params)
    except Exception as e:
        print(f"Database insertion failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database storage failed: {str(e)}"
        )
        
    # 3. Upload frontend-generated PDF receipt if sent
    if req.pdf:
        try:
            pdf_url = upload_base64_file(req.pdf.base64, req.pdf.name, folder="receipts")
            # Save PDF URL as an attachment
            attach_query = """
                INSERT INTO complaint_attachments (complaint_id, file_name, file_url)
                VALUES (%s, %s, %s)
            """
            execute_query(attach_query, (complaint_id, req.pdf.name, pdf_url))
        except Exception as e:
            print(f"Failed to upload PDF receipt: {e}")
            # We don't fail the whole transaction, but log it
            
    # 4. Upload other attachments
    for f in req.files:
        try:
            file_url = upload_base64_file(f.base64, f.name, folder="attachments")
            attach_query = """
                INSERT INTO complaint_attachments (complaint_id, file_name, file_url)
                VALUES (%s, %s, %s)
            """
            execute_query(attach_query, (complaint_id, f.name, file_url))
        except Exception as e:
            print(f"Failed to upload attachment {f.name}: {e}")
            # Continue uploading other files
            
    return ComplaintSubmitResponse(
        success=True,
        reference_number=reference_number,
        complaint_id=complaint_id
    )

@app.get("/complaints/track/{ref}")
def track_complaint(ref: str):
    query = """
        SELECT id, reference_number, full_name, cin, phone, email,
               complaint_type, ministry, description, status, created_at
        FROM complaints WHERE reference_number = %s
    """
    result = execute_query(query, (ref,), is_select=True)
    
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found"
        )
        
    complaint = result[0]
    
    # Fetch attachments
    attach_query = "SELECT file_name, file_url FROM complaint_attachments WHERE complaint_id = %s"
    attachments = execute_query(attach_query, (complaint['id'],), is_select=True)
    
    return {
        "success": True,
        "data": {
            "reference_number": complaint['reference_number'],
            "full_name": complaint['full_name'],
            "complaint_type": complaint['complaint_type'],
            "ministry": complaint['ministry'],
            "description": complaint['description'],
            "status": complaint['status'],
            "created_at": complaint['created_at'].isoformat() if hasattr(complaint['created_at'], 'isoformat') else str(complaint['created_at'])
        },
        "attachments": attachments
    }
