import httpx, cloudinary, cloudinary.utils

cloudinary.config(
    cloud_name="jrowsl81",
    api_key="876861144622723",
    api_secret="_INAGPRke-uQI50QxczwhTo6j1c"
)

# Use private_download_url for raw files
public_id = "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf"

# For raw files, the format is part of the public_id,
# so we pass format="" or format="pdf"
# Actually, private_download_url works differently - format is separate

# Method 1: private_download_url with raw resource type
private_url = cloudinary.utils.private_download_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV",
    format="pdf",
    resource_type="raw",
    type="upload",
    attachment=False
)
print(f"private_download_url: {private_url}")
r = httpx.get(private_url, follow_redirects=True, timeout=15)
print(f"  Status: {r.status_code}, Length: {len(r.content)}")

if r.status_code != 200:
    print(f"  Body: {r.text[:200]}")

# Method 2: private_download_url with public_id including extension
private_url2 = cloudinary.utils.private_download_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf",
    format="",
    resource_type="raw",
    type="upload",
    attachment=False
)
print(f"\nprivate_download_url (with ext in pub_id): {private_url2}")
r2 = httpx.get(private_url2, follow_redirects=True, timeout=15)
print(f"  Status: {r2.status_code}, Length: {len(r2.content)}")

if r2.status_code != 200:
    print(f"  Body: {r2.text[:200]}")

# Method 3: download_zip_url to see if we can download
zip_url = cloudinary.utils.download_zip_url(
    resource_type="raw",
    public_ids=["resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf"]
)
print(f"\ndownload_zip_url: {zip_url}")
