from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView

from posts.models import Post
from posts.serializers import PostSerializer
from django.db.models import Count, Exists, OuterRef, Value, BooleanField

from .models import Comment, Like, SavedPost
from .permissions import IsCommentAuthorOrReadOnly
from .serializers import CommentSerializer


class LikeActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, post_id):
        post = get_object_or_404(Post, pk=post_id)

        like, created = Like.objects.get_or_create(
            user=request.user,
            post=post,
        )

        return Response(
            {
                "liked": True,
                "created": created,
                "likes_count": post.likes.count(),
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request, post_id):
        post = get_object_or_404(Post, pk=post_id)

        Like.objects.filter(
            user=request.user,
            post=post,
        ).delete()

        return Response(
            {
                "liked": False,
                "likes_count": post.likes.count(),
            },
            status=status.HTTP_200_OK,
        )


class CommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return (
            Comment.objects
            .filter(post_id=self.kwargs["post_id"])
            .select_related("user", "post")
        )

    def perform_create(self, serializer):
        post = get_object_or_404(Post, pk=self.kwargs["post_id"])

        serializer.save(
            user=self.request.user,
            post=post,
        )


class CommentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CommentSerializer
    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsCommentAuthorOrReadOnly,
    ]

    def get_queryset(self):
        return Comment.objects.select_related("user", "post")

class SavePostActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, post_id):
        post = get_object_or_404(Post, pk=post_id)
        saved, created = SavedPost.objects.get_or_create(
            user=request.user,
            post=post,
        )
        return Response(
            {"saved": True, "created": created},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request, post_id):
        SavedPost.objects.filter(
            user=request.user,
            post_id=post_id,
        ).delete()
        return Response({"saved": False}, status=status.HTTP_200_OK)


class SavedPostsView(generics.ListAPIView):
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return (
            Post.objects
            .filter(saved_by__user=user)
            .select_related("author")
            .annotate(
                likes_count=Count("likes", distinct=True),
                comments_count=Count("comments", distinct=True),
                is_liked=Exists(
                    Like.objects.filter(post=OuterRef("pk"), user=user)
                ),
                is_saved=Value(True, output_field=BooleanField()),
            )
            .order_by("-saved_by__created_at")
        )
