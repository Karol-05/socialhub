from rest_framework import serializers

from .models import Comment


class CommentSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    post_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = Comment
        fields = (
            "id",
            "post_id",
            "user",
            "user_id",
            "content",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "post_id",
            "user",
            "user_id",
            "created_at",
            "updated_at",
        )