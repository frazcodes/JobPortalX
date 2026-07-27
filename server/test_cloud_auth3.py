import os, httpx, cloudinary, cloudinary.utils, cloudinary.api

cloudinary.config(
    cloud_name="jrowsl81",
    api_key="876861144622723",
    api_secret="_INAGPRke-uQI50QxczwhTo6j1c"
)

URLS_TO_TRY = []

# Approach 1: pass public_id WITHOUT extension + format="pdf"
s1, _ = cloudinary.utils.cloudinary_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV",
    resource_type="raw", type="upload", sign_url=True, secure=True, format="pdf"
)
URLS_TO_TRY.append(("Without ext + format=pdf", s1))

# Approach 2: pass public_id WITH extension (original)
s2, _ = cloudinary.utils.cloudinary_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf",
    resource_type="raw", type="upload", sign_url=True, secure=True
)
URLS_TO_TRY.append(("With extension", s2))

# Approach 3: use api.download_url (different method)
# No api.download_url exists, let's try a different approach

# Approach 4: uploader explicit with type=authenticated
s4, _ = cloudinary.utils.cloudinary_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV",
    resource_type="raw", type="authenticated", sign_url=True, secure=True
)
URLS_TO_TRY.append(("type=authenticated", s4))

# Approach 5: Use version from original
s5, _ = cloudinary.utils.cloudinary_url(
    "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV",
    resource_type="raw", type="upload", sign_url=True, secure=True,
    format="pdf", version="1784874635"
)
URLS_TO_TRY.append(("With version + format", s5))

for name, url in URLS_TO_TRY:
    print(f"\n{name}:")
    print(f"  URL: {url}")
    try:
        r = httpx.get(url, follow_redirects=True, timeout=15)
        print(f"  Status: {r.status_code}, Length: {len(r.content)}")
    except Exception as e:
        print(f"  Error: {e}")

# Approach 6: Use api.resource to get secure_url and then try with auth
print("\n\nApproach 6: Get secure_url from API, download with different auth")
try:
    res = cloudinary.api.resource(
        "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf",
        resource_type="raw"
    )
    su = res.get("secure_url")
    print(f"Secure URL from API: {su}")
    
    # Try signed URL with that
    signed, _ = cloudinary.utils.cloudinary_url(
        "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf",
        resource_type="raw", type="upload", sign_url=True, secure=True
    )
    print(f"Signed URL: {signed}")
    r = httpx.get(signed, follow_redirects=True, timeout=15)
    print(f"Status: {r.status_code}")
except Exception as e:
    print(f"Error: {e}")
