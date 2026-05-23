import os
import base64
import uuid
from dotenv import load_dotenv

load_dotenv()

supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_API_KEY")
bucket_name = os.getenv("SUPABASE_BUCKET", "complaints")

# Lazy client — only created when actually needed.
# This prevents a crash at startup when env vars are not yet configured.
_supabase_client = None

def _get_client():
    global _supabase_client
    if _supabase_client is not None:
        return _supabase_client

    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_API_KEY")

    if not url or not key:
        raise RuntimeError(
            "Supabase is not configured. "
            "Set SUPABASE_URL and SUPABASE_API_KEY in Hugging Face Space secrets."
        )

    from supabase import create_client
    _supabase_client = create_client(url, key)
    return _supabase_client


def upload_base64_file(file_base64: str, filename: str, folder: str = "attachments") -> str:
    """
    Decodes a base64 string and uploads it to Supabase Storage.
    Returns the public URL of the uploaded file.
    """
    client = _get_client()
    bucket = os.getenv("SUPABASE_BUCKET", "complaints")

    try:
        if "," in file_base64:
            file_base64 = file_base64.split(",")[1]

        file_data = base64.b64decode(file_base64)
        unique_id = str(uuid.uuid4())
        file_path = f"{folder}/{unique_id}_{filename}"

        client.storage.from_(bucket).upload(
            path=file_path,
            file=file_data,
            file_options={"content-type": "application/octet-stream"},
        )

        url_res = client.storage.from_(bucket).get_public_url(file_path)
        return url_res
    except Exception as e:
        print(f"Error uploading file to Supabase: {e}")
        raise e
