from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()

class FollowUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "display_name",
            "bio",
            "avatar",
        )
        read_only_fields = fields