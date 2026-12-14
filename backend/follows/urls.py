from django.urls import path

from .views import (
    FollowersListView,
    FollowingListView,
    FollowActionView,
)

urlpatterns = [
    path("followers/", FollowersListView.as_view(), name="followers-list"),
    path("following/", FollowingListView.as_view(), name="following-list"),
    path("<int:user_id>/", FollowActionView.as_view(), name="follow-action"),
]