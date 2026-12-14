
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class UserRegistrationTests(APITestCase):
    def test_user_can_register(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "test@example.com",
                "username": "testuser",
                "password": "SocialHub#2026Secure",
                "password_confirm": "SocialHub#2026Secure",
                "display_name": "Test User",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            User.objects.filter(email="test@example.com").exists()
        )

    def test_registration_rejects_mismatched_passwords(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "test@example.com",
                "username": "testuser",
                "password": "SocialHub#2026Secure",
                "password_confirm": "Different#2026Secure",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class UserProfileTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser",
            password="SocialHub#2026Secure",
        )

    def test_profile_requires_authentication(self):
        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_user_can_view_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], self.user.email)

    def test_authenticated_user_can_update_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            "/api/auth/me/",
            {
                "display_name": "Updated Name",
                "bio": "Minha nova biografia.",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()

        self.assertEqual(self.user.display_name, "Updated Name")
        self.assertEqual(self.user.bio, "Minha nova biografia.")


class PasswordChangeTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            username="testuser",
            password="SocialHub#2026Secure",
        )

        self.client.force_authenticate(user=self.user)

    def test_user_can_change_password(self):
        response = self.client.post(
            "/api/auth/password/",
            {
                "current_password": "SocialHub#2026Secure",
                "new_password": "NewSocialHub#2026Secure",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password("NewSocialHub#2026Secure")
        )

    def test_password_change_rejects_wrong_current_password(self):
        response = self.client.post(
            "/api/auth/password/",
            {
                "current_password": "WrongPassword#2026",
                "new_password": "NewSocialHub#2026Secure",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
