from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Follow
from .serializers import FollowUserSerializer

User = get_user_model()

class FollowActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):
        target_user = get_object_or_404(User, pk=user_id)

        if target_user == request.user:
            return Response(
                {"detail": "Você não pode seguir a si mesmo."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            following=target_user,
        )

        return Response(
            {
                "detail": (
                    "Usuário seguido com sucesso."
                    if created
                    else "Você já segue este usuário."
                )
            },
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            ),
        )

    def delete(self, request, user_id):
        target_user = get_object_or_404(User, pk=user_id)

        Follow.objects.filter(
            follower=request.user,
            following=target_user,
        ).delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

class FollowersListView(generics.ListAPIView):
    serializer_class = FollowUserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            User.objects
            .filter(following__following=self.request.user)
            .order_by("username")
            .distinct()
        )

class FollowingListView(generics.ListAPIView):
    serializer_class = FollowUserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            User.objects
            .filter(followers__follower=self.request.user)
            .order_by("username")
            .distinct()
        )