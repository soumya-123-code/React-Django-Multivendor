from django.conf import settings


def abs_url(request, filefield):
    if not filefield:
        return None
    try:
        url = filefield.url
    except (ValueError, AttributeError):
        return None
    if request:
        return request.build_absolute_uri(url)
    return url


def get_shipping_fee():
    try:
        from settings.models import SiteSetting
        site = SiteSetting.objects.first()
        return float(site.shipping or 0) if site else 0
    except Exception:
        return 0


def payment_flags():
    def present(value):
        return bool(value) and str(value).strip() != ''

    return {
        'stripe': present(getattr(settings, 'STRIPE_PUBLIC_KEY', None)),
        'razorpay': present(getattr(settings, 'RAZORPAY_KEY_ID', None)),
        'paymob': present(getattr(settings, 'API_KEY', None)),
        'fatoorah': present(getattr(settings, 'FATOORAH_API_KEY', None)),
        'paypal': present(getattr(settings, 'PAYPAL_CLIENT_ID', None)),
        'stripe_public_key': getattr(settings, 'STRIPE_PUBLIC_KEY', '') or '',
        'razorpay_key_id': getattr(settings, 'RAZORPAY_KEY_ID', None) or '',
        'paypal_client_id': getattr(settings, 'PAYPAL_CLIENT_ID', None) or '',
        'paypal_currency': getattr(settings, 'PAYPAL_CURRENCY', 'USD'),
    }


def user_role(user):
    if not user or not user.is_authenticated:
        return 'guest'
    if user.is_superuser or user.is_staff:
        return 'admin'
    from accounts.models import Profile
    profile = Profile.objects.filter(user=user).first()
    if not profile:
        return 'customer'
    if profile.status == 'vendor':
        return 'vendor'
    return 'customer'
