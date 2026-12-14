from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView

from posts.models import Post

from .models import Comment, Like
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