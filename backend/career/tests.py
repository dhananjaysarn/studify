from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken


class CareerApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="career@example.com", email="career@example.com", password="StrongPass123")
        self.other = get_user_model().objects.create_user(username="career-other@example.com", email="career-other@example.com", password="StrongPass123")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {RefreshToken.for_user(self.user).access_token}")

    def test_owned_skill_and_career_profile(self):
        skill = self.client.post("/api/v1/skills/", {"name": "React", "progress": 40, "target": 80}, format="json")
        self.assertEqual(skill.status_code, 201)
        profile = self.client.patch("/api/v1/career/profile/me/", {"role": "Full-Stack Developer"}, format="json")
        self.assertEqual(profile.data["role"], "Full-Stack Developer")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {RefreshToken.for_user(self.other).access_token}")
        self.assertEqual(self.client.get(f"/api/v1/skills/{skill.data['id']}/").status_code, 404)
