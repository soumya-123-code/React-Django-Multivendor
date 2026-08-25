from rest_framework.permissions import BasePermission, SAFE_METHODS
from accounts.models import Profile


def get_profile(user):
    if not user or not user.is_authenticated:
        return None
    return Profile.objects.filter(user=user).first()


class IsCustomer(BasePermission):
    def has_permission(self, request, view):
        profile = get_profile(request.user)
        return bool(profile)


class IsVendor(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        profile = get_profile(user)
        if not profile or profile.status != 'vendor':
            return False
        if user and (user.is_staff or user.is_superuser):
            return True
        return bool(profile.admission)


class IsAdminUser(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser))


get_profile = get_profile
IsVendor = IsVendor
IsAdminUser = IsAdminUser


class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser))
