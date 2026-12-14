from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Follow

User = get_user_model()

class FollowTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="user@example.com",
            username="user",
            password="SocialHub#2026Secure",
        )

        self.target = User.objects.create_user(
            email="target@example.com",
            username="target",
            password="SocialHub#2026Secure",
        )

        self.client.force_authenticate(user=self.user)

    def test_user_can_follow_another_user(self):
        response = self.client.post(
            f"/api/follows/{self.target.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Follow.objects.filter(
                follower=self.user,
                following=self.target,
            ).exists()
        )

    def test_user_cannot_follow_themselves(self):
        response = self.client.post(
            f"/api/follows/{self.user.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_duplicate_follow_does_not_create_another_relationship(self):
        self.client.post(f"/api/follows/{self.target.id}/")
        response = self.client.post(f"/api/follows/{self.target.id}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Follow.objects.count(), 1)

    def test_user_can_unfollow_another_user(self):
        Follow.objects.create(
            follower=self.user,
            following=self.target,
        )

        response = self.client.delete(
            f"/api/follows/{self.target.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )
        self.assertFalse(Follow.objects.exists())

    def test_user_can_list_followers(self):
        Follow.objects.create(
            follower=self.target,
            following=self.user,
        )

        response = self.client.get("/api/follows/followers/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["username"], "target")

    def test_user_can_list_following(self):
        Follow.objects.create(
            follower=self.user,
            following=self.target,
        )

        response = self.client.get("/api/follows/following/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["username"], "target")

    def test_follow_endpoints_require_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/follows/followers/")

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )