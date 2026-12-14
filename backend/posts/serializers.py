from rest_framework import serializers

from .models import Post


class PostSerializer(serializers.ModelSerializer):
    author = serializers.StringRelatedField(read_only=True)
    author_id = serializers.IntegerField(source="author.id", read_only=True)
    likes_count = serializers.IntegerField(read_only=True)
    comments_count = serializers.IntegerField(read_only=True)
    is_liked = serializers.BooleanField(read_only=True)
    is_saved = serializers.BooleanField(read_only=True)

    class Meta:
        model = Post
        fields = (
            "id",
            "author",
            "author_id",
            "content",
            "image",
            "likes_count",
            "comments_count",
            "is_liked",
            "is_saved",
            "is_saved",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "author",
            "author_id",
            "likes_count",
            "comments_count",
            "is_liked",
            "is_saved",
            "created_at",
            "updated_at",
        )