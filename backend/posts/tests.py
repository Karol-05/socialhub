
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from follows.models import Follow
from .models import Post


User = get_user_model()


class PostAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="user@example.com",
            username="user",
            password="StrongPass123!",
        )

        self.other_user = User.objects.create_user(
            email="other@example.com",
            username="other",
            password="StrongPass123!",
        )

        self.third_user = User.objects.create_user(
            email="third@example.com",
            username="third",
            password="StrongPass123!",
        )

        self.post = Post.objects.create(
            author=self.user,
            content="Minha primeira publicação",
        )

        self.other_post = Post.objects.create(
            author=self.other_user,
            content="Publicação de outro usuário",
        )

    def test_authenticated_user_can_create_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            "/api/posts/",
            {"content": "Nova publicação"},
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["content"], "Nova publicação")
        self.assertEqual(response.data["author_id"], self.user.id)

    def test_anonymous_user_cannot_create_post(self):
        response = self.client.post(
            "/api/posts/",
            {"content": "Publicação anônima"},
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_can_retrieve_post(self):
        response = self.client.get(
            f"/api/posts/{self.post.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["content"], self.post.content)

    def test_author_can_update_own_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            f"/api/posts/{self.post.id}/",
            {"content": "Conteúdo atualizado"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["content"], "Conteúdo atualizado")

    def test_user_cannot_update_another_users_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            f"/api/posts/{self.other_post.id}/",
            {"content": "Tentativa de alteração"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_author_can_delete_own_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            f"/api/posts/{self.post.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Post.objects.filter(id=self.post.id).exists())

    def test_user_cannot_delete_another_users_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            f"/api/posts/{self.other_post.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_feed_only_shows_followed_users_posts(self):
        self.client.force_authenticate(user=self.user)

        Follow.objects.create(
            follower=self.user,
            following=self.other_user,
        )

        response = self.client.get("/api/posts/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        posts = response.data["results"]
        post_ids = [post["id"] for post in posts]

        self.assertIn(self.other_post.id, post_ids)
        self.assertNotIn(self.post.id, post_ids)

    def test_anonymous_feed_is_empty(self):
        response = self.client.get("/api/posts/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 0)

    def test_user_posts_endpoint_returns_only_selected_user_posts(self):
        response = self.client.get("/api/posts/user/user/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        posts = response.data["results"]
        post_ids = [post["id"] for post in posts]

        self.assertIn(self.post.id, post_ids)
        self.assertNotIn(self.other_post.id, post_ids)
