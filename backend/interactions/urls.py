from django.urls import path

from .views import (
    CommentDetailView,
    CommentListCreateView,
    LikeActionView,
)

urlpatterns = [
    path(
        "posts/<int:post_id>/like/",
        LikeActionView.as_view(),
        name="post-like",
    ),
    path(
        "posts/<int:post_id>/comments/",
        CommentListCreateView.as_view(),
        name="post-comments",
    ),
    path(
        "comments/<int:pk>/",
        CommentDetailView.as_view(),
        name="comment-detail",
    ),
]
