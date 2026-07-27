import os, cloudinary, cloudinary.api

os.environ["CLOUDINARY_CLOUD_NAME"] = "jrowsl81"
os.environ["CLOUDINARY_API_KEY"] = "876861144622723"
os.environ["CLOUDINARY_API_SECRET"] = "_INAGPRke-uQI50QxczwhTo6j1c"

cloudinary.config(
    cloud_name="jrowsl81",
    api_key="876861144622723",
    api_secret="_INAGPRke-uQI50QxczwhTo6j1c"
)

# Try to get resource info
for pub_id in ["resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV.pdf",
               "resumes/6a61b164ff8d2136f237a05d_Ahmad_Faraz_CV"]:
    try:
        result = cloudinary.api.resource(pub_id, resource_type="raw")
        print(f"Found '{pub_id}':")
        print(f"  Type: {result.get('resource_type')}")
        print(f"  Format: {result.get('format')}")
        print(f"  Public ID: {result.get('public_id')}")
        print(f"  Secure URL: {result.get('secure_url')}")
        print(f"  Created: {result.get('created_at')}")
    except Exception as e:
        print(f"Error '{pub_id}': {e}")

# List recent raw resources
try:
    result = cloudinary.api.resources(resource_type="raw", max_results=10, types=["upload"])
    resources = result.get("resources", [])
    print(f"\nRaw resources ({len(resources)}):")
    for r in resources:
        print(f"  - {r['public_id']}")
except Exception as e:
    print(f"Error listing: {e}")
