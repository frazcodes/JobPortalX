import os, base64, urllib.request, json
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
api_key = os.getenv("CLOUDINARY_API_KEY")
api_secret = os.getenv("CLOUDINARY_API_SECRET")

print(f"Cloud: {cloud_name}, Key: {api_key}, Secret len: {len(api_secret or '')}")

# Ping
req = urllib.request.Request(f"https://api.cloudinary.com/v1_1/{cloud_name}/ping")
creds = base64.b64encode(f"{api_key}:{api_secret}".encode()).decode()
req.add_header("Authorization", f"Basic {creds}")

try:
    resp = urllib.request.urlopen(req)
    print("Ping OK:", resp.read().decode()[:200])
except urllib.error.HTTPError as e:
    print(f"Ping HTTP {e.code}: {e.read().decode()[:200]}")
except Exception as e:
    print(f"Ping error: {e}")
