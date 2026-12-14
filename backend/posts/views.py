
from django.contrib.auth import get_user_model
from django.db.models import (
    BooleanField,
    Count,
    Exists,
    OuterRef,
    Value,
)
from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from follows.models import Follow
from interactions.models import Like, SavedPost

from .models import Post
from .pagination import PostPagination
from .permissions import IsAuthorOrReadOnly
from .serializers import PostSerializer

User = get_user_model()

def get_annotated_posts(user):
    queryset = Post.objects.select_related("author").annotate(
        likes_count=Count("likes", distinct=True),
        comments_count=Count("comments", distinct=True),
    )

    if user.is_authenticated:
        queryset = queryset.annotate(
            is_liked=Exists(
                Like.objects.filter(
                    post=OuterRef("pk"),
                    user=user,
                )
            ),
            is_saved=Exists(
                SavedPost.objects.filter(
                    post=OuterRef("pk"),
                    user=user,
                )
            ),
        )
    else:
        queryset = queryset.annotate(
            is_liked=Value(False, output_field=BooleanField()),
            is_saved=Value(False, output_field=BooleanField())
        )

    return queryset

class PostFeedView(generics.ListCreateAPIView):
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    pagination_class = PostPagination

    def get_queryset(self):
        user = self.request.user

        if not user.is_authenticated:
            return get_annotated_posts(user).none()

        followed_users = Follow.objects.filter(
            follower=user,
            following=OuterRef("author_id"),
        )

        return (
            get_annotated_posts(user)
            .filter(Exists(followed_users))
            .order_by("-created_at")
        )

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PostSerializer
    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsAuthorOrReadOnly,
    ]

    def get_queryset(self):
        return get_annotated_posts(self.request.user)

class UserPostsView(generics.ListAPIView):
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    pagination_class = PostPagination

    def get_queryset(self):
        username = self.kwargs["username"]

        profile = get_object_or_404(
            User,
            username=username,
        )

        return (
            get_annotated_posts(self.request.user)
            .filter(author=profile)
            .order_by("-created_at")
        )