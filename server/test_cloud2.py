import os, base64, requests
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
api_key = os.getenv("CLOUDINARY_API_KEY")
api_secret = os.getenv("CLOUDINARY_API_SECRET")

# Test 1: Direct HTTP ping
r = requests.get(f"https://api.cloudinary.com/v1_1/{cloud_name}/ping",
                 auth=(api_key, api_secret))
print(f"Ping: {r.status_code} {r.text[:100] if r.text else 'empty'}")

# Test 2: Direct upload POST
b64 = base64.b64encode(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82').decode()

ts = int(Path(".").stat().st_mtime)  # simple timestamp

r2 = requests.post(
    f"https://api.cloudinary.com/v1_1/{cloud_name}/image/upload",
    data={
        "file": f"data:image/png;base64,{b64}",
        "public_id": f"test_{ts}",
        "api_key": api_key,
        "timestamp": ts,
        "signature": None,  # will use upload_presets or unsigned
    },
)
print(f"Upload (unsigned): {r2.status_code} {r2.text[:200]}")
