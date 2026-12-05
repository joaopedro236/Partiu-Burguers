#!/usr/bin/env python3
"""Download menu photos into public/fotos and write the product-to-file manifest.

Run from the repository root after setting VITE_API_URL, for example:
    python scripts/download_images.py
"""

import json
import os
from pathlib import Path
from urllib.parse import urlparse

import requests

API_URL = os.getenv("VITE_API_URL", "http://localhost:8000").rstrip("/")
PHOTOS_DIR = Path(__file__).resolve().parents[1] / "public" / "fotos"
MANIFEST_PATH = PHOTOS_DIR / "manifest.json"


def main():
    PHOTOS_DIR.mkdir(parents=True, exist_ok=True)
    response = requests.get(f"{API_URL}/getTrips", timeout=20)
    response.raise_for_status()
    payload = response.json()
    orders = payload.get("orders", [])
    manifest = {}
    failures = []

    for order in orders:
        product_id = str(order.get("id", ""))
        image_url = order.get("image_url")
        if not product_id or not image_url:
            continue
        try:
            image_response = requests.get(image_url, timeout=30)
            image_response.raise_for_status()
            suffix = Path(urlparse(image_url).path).suffix.lower()
            if suffix not in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}:
                content_type = image_response.headers.get("Content-Type", "").split(";")[0]
                suffix = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/avif": ".avif"}.get(content_type, ".img")
            filename = f"{product_id}{suffix}"
            (PHOTOS_DIR / filename).write_bytes(image_response.content)
            manifest[product_id] = f"/fotos/{filename}"
            print(f"Downloaded product {product_id}: {filename}")
        except requests.RequestException as error:
            failures.append((product_id, str(error)))
            print(f"Could not download product {product_id}: {error}")

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(manifest)} photos in {PHOTOS_DIR}")
    if failures:
        print(f"{len(failures)} image(s) could not be downloaded; see messages above.")


if __name__ == "__main__":
    main()
