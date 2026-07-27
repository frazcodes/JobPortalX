import os, httpx, cloudinary, cloudinary.utils

CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "jrowsl81")
API_KEY = os.getenv("CLOUDINARY_API_KEY", "876861144622723")
API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "_INAGPRke-uQI50QxczwhTo6j1c")
URL = "https://res.cloudinary.com/jrowsl81/raw/upload/v1784874635/resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf"

cloudinary.config(cloud_name=CLOUD_NAME, api_key=API_KEY, api_secret=API_SECRET)

print("=== Test 1: Basic Auth CDN ===")
auth = httpx.BasicAuth(username=API_KEY, password=API_SECRET)
r = httpx.get(URL, auth=auth, follow_redirects=True)
print(f"Status: {r.status_code}, Length: {len(r.content)}")
if r.status_code != 200:
    print(f"Body: {r.text[:300]}")

print("\n=== Test 2: Signed URL ===")
# public_id from URL - for raw files it includes extension
signed, _ = cloudinary.utils.cloudinary_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf",
    resource_type="raw", type="upload", sign_url=True, secure=True
)
print(f"Signed URL: {signed}")
r2 = httpx.get(signed, follow_redirects=True)
print(f"Status: {r2.status_code}, Length: {len(r2.content)}")
if r2.status_code != 200:
    print(f"Body: {r2.text[:300]}")

print("\n=== Test 3: Signed URL without extension ===")
signed2, _ = cloudinary.utils.cloudinary_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV",
    resource_type="raw", type="upload", sign_url=True, secure=True
)
print(f"Signed URL: {signed2}")
r3 = httpx.get(signed2, follow_redirects=True)
print(f"Status: {r3.status_code}, Length: {len(r3.content)}")
if r3.status_code != 200:
    print(f"Body: {r3.text[:300]}")

print("\n=== Test 4: Cloudinary API download ===")
api_url = f"https://api.cloudinary.com/v1_1/{CLOUD_NAME}/raw/upload/resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf"
r4 = httpx.get(api_url, auth=auth, follow_redirects=True)
print(f"Status: {r4.status_code}, Length: {len(r4.content)}")
if r4.status_code != 200:
    print(f"Body: {r4.text[:300]}")
