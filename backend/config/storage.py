from django.core.files.storage import Storage
import cloudinary
import cloudinary.uploader


class CloudinaryMediaStorage(Storage):
    def get_available_name(self, name, max_length=None):
        return name

    def _save(self, name, content):
        parts = name.rsplit("/", 1)
        folder = parts[0] if len(parts) > 1 else "uploads"

        result = cloudinary.uploader.upload(
            content,
            folder=f"socialhub/{folder}",
            resource_type="image",
        )
        return result["public_id"]

    def url(self, name):
        return cloudinary.CloudinaryImage(name).build_url(secure=True)

    def exists(self, name):
        return False

    def delete(self, name):
        cloudinary.uploader.destroy(name, resource_type="image")
