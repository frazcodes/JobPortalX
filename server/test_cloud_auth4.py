import base64, httpx, cloudinary, cloudinary.utils, cloudinary.api, cloudinary.uploader

cloudinary.config(
    cloud_name="jrowsl81",
    api_key="876861144622723",
    api_secret="_INAGPRke-uQI50QxczwhTo6j1c"
)

# Test: try to access a PDF that was uploaded as "image" resource type
# Let's look at an avatar (image) for comparison
try:
    res = cloudinary.api.resource("avatars/user_67a114b6a75a2c849c539706", resource_type="image")
    print("Avatar found as image:")
    print(f"  URL: {res.get('secure_url')[:80]}...")
    r = httpx.get(res["secure_url"], follow_redirects=True)
    print(f"  CDN access: {r.status_code}")
except Exception as e:
    print(f"Avatar error: {e}")

# Test: what about re-uploading our PDF as image resource type?
print("\n--- Uploading a test PDF as image type ---")
# Read the PDF from the existing URL
try:
    existing = cloudinary.api.resource(
        "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf",
        resource_type="raw"
    )
    print(f"Existing raw file: {existing.get('secure_url')}")
except Exception as e:
    print(f"Cannot find existing: {e}")

# Instead, let's try another approach: use api.download
# Cloudinary has a download/generate_url approach
# Let me check the actual cloudinary utils methods available
print("\nAvailable cloudinary.utils methods:")
for attr in dir(cloudinary.utils):
    if not attr.startswith('_'):
        print(f"  {attr}")
