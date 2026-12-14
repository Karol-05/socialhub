
from django.urls import path

from .views import PostDetailView, PostFeedView, UserPostsView

urlpatterns = [
    path("", PostFeedView.as_view(), name="post-feed"),
    path("user/<str:username>/", UserPostsView.as_view(), name="user-posts"),
    path("<int:pk>/", PostDetailView.as_view(), name="post-detail"),
]