import string
import secrets

def generate_ai_password(length=20, temperature=0.4):
    """
    Secure procedural password generator.
    Replaces the insecure, heavy LSTM-based REMAKA model with a CSPRNG-based approach.
    Maintains the same interface for backward compatibility with `main.py`.
    The `temperature` parameter is ignored but kept to preserve the API contract.
    """
    length = max(8, min(int(length), 64))
    
    # We guarantee at least one uppercase, one lowercase, one digit, and one special char
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    
    password = [
        secrets.choice(string.ascii_uppercase),
        secrets.choice(string.ascii_lowercase),
        secrets.choice(string.digits),
        secrets.choice("!@#$%^&*")
    ]
    
    # Fill the rest randomly
    for _ in range(length - 4):
        password.append(secrets.choice(alphabet))
        
    # Shuffle to ensure randomness
    secrets.SystemRandom().shuffle(password)
    
    return "".join(password)
