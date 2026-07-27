import os, sys, base64
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
api_key = os.getenv("CLOUDINARY_API_KEY")
api_secret = os.getenv("CLOUDINARY_API_SECRET")

print(f"Cloud name: {cloud_name}")
print(f"API key: {api_key}")
print(f"Secret length: {len(api_secret) if api_secret else 0}")

os.environ["CLOUDINARY_URL"] = f"cloudinary://{api_key}:{api_secret}@{cloud_name}"

import cloudinary
import cloudinary.uploader

cloudinary.config(secure=True)
print(f"Config cloud_name: {cloudinary.config().cloud_name}")
print(f"Config api_key: {cloudinary.config().api_key}")

b64 = base64.b64encode(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82').decode()

try:
    r = cloudinary.uploader.upload("data:image/png;base64," + b64, resource_type="image")
    print("Upload OK:", r["secure_url"])
except Exception as e:
    print("Upload failed:", e)
    sys.exit(1)
