
from django.contrib.auth import get_user_model
from django.db.models import Count, Exists, OuterRef
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.parsers import JSONParser, FormParser, MultiPartParser
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from follows.models import Follow

from .serializers import (
    PasswordChangeSerializer,
    PublicUserProfileSerializer,
    UserProfileSerializer,
    UserRegistrationSerializer,
)

User = get_user_model()


class UserRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]


class UserProfileView(generics.RetrieveUpdateAPIView):
    def partial_update(self, request, *args, **kwargs):
        print("UPLOAD CONTENT TYPE:", request.content_type)
        print("UPLOAD DATA:", request.data)
        print("UPLOAD FILES:", request.FILES)
        return super().partial_update(request, *args, **kwargs)

    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, FormParser, MultiPartParser]

    def get_object(self):
        return self.request.user


class PasswordChangeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PasswordChangeSerializer(
            data=request.data,
            context={"request": request},
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"detail": "Senha alterada com sucesso."},
            status=status.HTTP_200_OK,
        )


class PublicUserProfileView(RetrieveAPIView):
    serializer_class = PublicUserProfileSerializer
    permission_classes = [AllowAny]
    lookup_field = "username"

    def get_queryset(self):
        return User.objects.annotate(
            followers_count=Count("followers", distinct=True),
            following_count=Count("following", distinct=True),
        )



class UserSearchView(generics.ListAPIView):
    serializer_class = PublicUserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        query = self.request.query_params.get("q", "").strip()

        queryset = User.objects.exclude(pk=user.pk)

        if query:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(username__icontains=query)
                | Q(display_name__icontains=query)
            )

        return (
            queryset
            .annotate(
                followers_count=Count("followers", distinct=True),
                following_count=Count("following", distinct=True),
                is_following=Exists(
                    Follow.objects.filter(
                        follower=user,
                        following=OuterRef("pk"),
                    )
                ),
            )
            .order_by("-date_joined")[:20]
        )
