from django.urls import path

from .views import (
    PasswordChangeView,
    PublicUserProfileView,
    UserProfileView,
    UserRegistrationView,
)

urlpatterns = [
    path(
        "register/",
        UserRegistrationView.as_view(),
        name="register",
    ),
    path(
        "me/",
        UserProfileView.as_view(),
        name="my-profile",
    ),
    path(
        "password/",
        PasswordChangeView.as_view(),
        name="password-change",
    ),
    path(
        "profile/<str:username>/",
        PublicUserProfileView.as_view(),
        name="public-profile",
    ),
]