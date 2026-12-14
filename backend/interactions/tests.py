from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from posts.models import Post
from .models import Comment, Like

User = get_user_model()


class InteractionTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="user@example.com",
            username="user",
            password="StrongPassword123!",
        )

        self.other_user = User.objects.create_user(
            email="other@example.com",
            username="other",
            password="StrongPassword123!",
        )

        self.post = Post.objects.create(
            author=self.other_user,
            content="Publicação para testar interações.",
        )

        self.client.force_authenticate(user=self.user)

    def test_user_can_like_post(self):
        response = self.client.post(
            f"/api/interactions/posts/{self.post.id}/like/"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["liked"])
        self.assertEqual(Like.objects.count(), 1)

    def test_duplicate_like_does_not_create_another_like(self):
        self.client.post(
            f"/api/interactions/posts/{self.post.id}/like/"
        )

        response = self.client.post(
            f"/api/interactions/posts/{self.post.id}/like/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Like.objects.count(), 1)

    def test_user_can_unlike_post(self):
        Like.objects.create(user=self.user, post=self.post)

        response = self.client.delete(
            f"/api/interactions/posts/{self.post.id}/like/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data["liked"])
        self.assertEqual(Like.objects.count(), 0)

    def test_anonymous_user_cannot_like_post(self):
        self.client.force_authenticate(user=None)

        response = self.client.post(
            f"/api/interactions/posts/{self.post.id}/like/"
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_can_create_comment(self):
        response = self.client.post(
            f"/api/interactions/posts/{self.post.id}/comments/",
            {"content": "Ótima publicação!"},
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Comment.objects.count(), 1)
        self.assertEqual(Comment.objects.first().user, self.user)

    def test_user_can_list_post_comments(self):
        Comment.objects.create(
            user=self.user,
            post=self.post,
            content="Comentário de teste.",
        )

        response = self.client.get(
            f"/api/interactions/posts/{self.post.id}/comments/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_user_can_edit_own_comment(self):
        comment = Comment.objects.create(
            user=self.user,
            post=self.post,
            content="Texto original.",
        )

        response = self.client.patch(
            f"/api/interactions/comments/{comment.id}/",
            {"content": "Texto atualizado."},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        comment.refresh_from_db()
        self.assertEqual(comment.content, "Texto atualizado.")

    def test_user_cannot_edit_another_users_comment(self):
        comment = Comment.objects.create(
            user=self.other_user,
            post=self.post,
            content="Comentário de outra pessoa.",
        )

        response = self.client.patch(
            f"/api/interactions/comments/{comment.id}/",
            {"content": "Tentativa de alteração."},
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_user_can_delete_own_comment(self):
        comment = Comment.objects.create(
            user=self.user,
            post=self.post,
            content="Comentário para excluir.",
        )

        response = self.client.delete(
            f"/api/interactions/comments/{comment.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Comment.objects.filter(id=comment.id).exists())

    def test_user_cannot_delete_another_users_comment(self):
        comment = Comment.objects.create(
            user=self.other_user,
            post=self.post,
            content="Comentário protegido.",
        )

        response = self.client.delete(
            f"/api/interactions/comments/{comment.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)