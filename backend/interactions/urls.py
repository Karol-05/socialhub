from django.urls import path

from .views import (
    CommentDetailView,
    CommentListCreateView,
    LikeActionView,
    SavePostActionView,
    SavedPostsView,
)

urlpatterns = [
    path("saved/", SavedPostsView.as_view(), name="saved-posts"),
    path("posts/<int:post_id>/save/", SavePostActionView.as_view(), name="post-save"),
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
