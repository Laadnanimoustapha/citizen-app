import os
import base64
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_API_KEY")
bucket_name = os.getenv("SUPABASE_BUCKET", "complaints")

if not supabase_url or not supabase_key:
    raise ValueError("SUPABASE_URL and SUPABASE_API_KEY environment variables must be set")

supabase: Client = create_client(supabase_url, supabase_key)

def upload_base64_file(file_base64: str, filename: str, folder: str = "attachments") -> str:
    """
    Decodes a base64 string and uploads it to Supabase Storage.
    Returns the public URL of the uploaded file.
    """
    try:
        # If prefix data:image/png;base64, exists, strip it
        if "," in file_base64:
            file_base64 = file_base64.split(",")[1]
            
        file_data = base64.b64decode(file_base64)
        
        # Ensure path is unique
        import uuid
        unique_id = str(uuid.uuid4())
        file_path = f"{folder}/{unique_id}_{filename}"
        
        # Check if bucket exists, if not attempt to create it (optional, handled by supabase usually)
        # Uploading to Supabase Storage
        res = supabase.storage.from_(bucket_name).upload(
            path=file_path,
            file=file_data,
            file_options={"content-type": "application/octet-stream"}
        )
        
        # Get public URL
        url_res = supabase.storage.from_(bucket_name).get_public_url(file_path)
        return url_res
    except Exception as e:
        print(f"Error uploading file to Supabase: {e}")
        raise e
