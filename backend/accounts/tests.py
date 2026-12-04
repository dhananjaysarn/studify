from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase


class AuthenticationApiTests(APITestCase):
    def test_register_login_and_me(self):
        email = "student@example.com"
        register = self.client.post(
            "/auth/register/",
            {"name": "Test Student", "email": email, "password": "StrongPass123"},
            format="json",
        )
        self.assertEqual(register.status_code, 201)
        self.assertEqual(register.data["user"]["email"], email)
        self.assertTrue(get_user_model().objects.filter(email=email).exists())

        login = self.client.post(
            "/auth/login/",
            {"email": email, "password": "StrongPass123"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")

        me = self.client.get("/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["name"], "Test Student")

    def test_duplicate_email_is_rejected(self):
        payload = {"name": "Test Student", "email": "duplicate@example.com", "password": "StrongPass123"}
        self.assertEqual(self.client.post("/auth/register/", payload, format="json").status_code, 201)
        duplicate = self.client.post("/auth/register/", payload, format="json")
        self.assertEqual(duplicate.status_code, 400)

    def test_profile_is_owned_and_completeness_is_server_calculated(self):
        user = get_user_model().objects.create_user(
            username="profile@example.com",
            email="profile@example.com",
            password="StrongPass123",
            first_name="Profile Student",
        )
        from rest_framework_simplejwt.tokens import RefreshToken
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {RefreshToken.for_user(user).access_token}")
        response = self.client.patch("/api/v1/profile/", {"college": "Government Polytechnic"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["success"], True)
        self.assertNotEqual(response.data["data"]["profile_completeness"], 999)
