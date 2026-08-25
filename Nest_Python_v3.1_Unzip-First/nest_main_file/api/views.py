from datetime import date
from django.conf import settings
from django.contrib.auth.models import User, Group, Permission
from django.contrib.auth import authenticate
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db.models import Q, Sum
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from rest_framework import status, viewsets, parsers, filters, serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import Profile, BankAccount, SocialLink
from products.models import Product, ProductImage, ProductRating, ProductSize
from categories.models import SuperCategory, MainCategory, SubCategory, MiniCategory
from orders.models import (
    Order, OrderDetails, Coupon, Payment, Country, OrderSupplier, OrderDetailsSupplier,
)
from home.models import (
    Carousel, HomeAdSidebar, HomeAdMiddlebar, HomeAdSupplier, HomeAdDaily,
    HomeAdDealTime, VendorDetailsAdImage, ShopAdSidebar, HotDealAd, HeadTextAd,
)
from settings.models import SocailLinks, ContactInfo, SupportNumber, SiteSetting, HomePageTheme
from blog.models import Post, Comment
from pages.models import PagesList
from contact.models import MessagesList
from newsletters.models import Newsletter
from payments.models import VendorPayments
from .permissions import IsVendor, IsAdminUser, get_profile
from .serializers import (
    ProfileSerializer, SuperCategorySerializer, MainCategorySerializer, SubCategorySerializer,
    MiniCategorySerializer, CategoryTreeSerializer, ProductCardSerializer, ProductDetailSerializer,
    OrderSerializer, VendorOrderSerializer, BankAccountSerializer, SocialLinkSerializer,
    VendorPaymentSerializer, PostSerializer, CommentSerializer, PageSerializer,
    SiteSettingSerializer, RegisterSerializer, VendorRegisterSerializer, MeSerializer,
    CountrySerializer, model_serializer_factory,
)
from .utils import abs_url, get_shipping_fee, payment_flags, user_role
from .cart import get_open_order, recalc_order, add_to_cart, remove_item, apply_coupon, attach_user_to_guest_cart
from currencies.models import Currency


def jwt_pair(user):
    refresh = RefreshToken.for_user(user)
    return {'access': str(refresh.access_token), 'refresh': str(refresh)}


def live_products():
    qs = Product.objects.all()
    if hasattr(Product, 'PRDISDeleted'):
        qs = qs.filter(PRDISDeleted=False)
    if hasattr(Product, 'PRDISactive'):
        qs = qs.filter(PRDISactive=True)
    return qs


def vendor_of(user):
    return Profile.objects.filter(user=user, status='vendor').first()


def ad_list(request, qs):
    return [{
        'id': obj.id,
        'title': getattr(obj, 'ad_title', None),
        'url': getattr(obj, 'ad_URL', None),
        'image_url': abs_url(request, getattr(obj, 'ad_mage', None)),
        'position': getattr(obj, 'image_position', None),
    } for obj in qs]


@api_view(['GET'])
@permission_classes([AllowAny])
def bootstrap(request):
    site = SiteSetting.objects.first()
    social = SocailLinks.objects.first()
    contact = ContactInfo.objects.filter(active=True).first() or ContactInfo.objects.first()
    support = list(SupportNumber.objects.all()[:3])
    theme = HomePageTheme.objects.filter(active=True).first()
    pages = PagesList.objects.filter(active=True)
    cats = SuperCategory.objects.all()
    cart = get_open_order(request)
    currencies = [{'code': getattr(settings, 'DEFAULT_CURRENCY', 'USD'), 'name': 'US Dollar', 'symbol': '$'}]
    try:
        from currencies.models import Currency
        currencies = list(Currency.objects.filter(is_active=True).values('code', 'name', 'symbol'))
    except Exception:
        pass
    return Response({
        'site': SiteSettingSerializer(site, context={'request': request}).data if site else None,
        'social': {
            'facebook': getattr(social, 'facebook', ''),
            'twitter': getattr(social, 'twitter', ''),
            'youtube': getattr(social, 'youtube', ''),
            'pinterest': getattr(social, 'pinterest', ''),
            'instagram': getattr(social, 'instagram', ''),
        } if social else {},
        'contact': {
            'description': getattr(contact, 'description', ''),
            'full_address': getattr(contact, 'full_address', ''),
            'phone': getattr(contact, 'phone', ''),
            'email': getattr(contact, 'email', ''),
            'work_time': getattr(contact, 'Work_time', ''),
            'map_link': getattr(contact, 'map_link', ''),
        } if contact else {},
        'support': [{'number': s.number, 'work_time': s.Work_time} for s in support],
        'pages': PageSerializer(pages, many=True).data,
        'categories': SuperCategorySerializer(cats, many=True, context={'request': request}).data,
        'category_tree': CategoryTreeSerializer(cats, many=True, context={'request': request}).data,
        'hot_deals': ad_list(request, HotDealAd.objects.all()),
        'head_ads': [{'id': a.id, 'title': a.ad_title, 'url': a.ad_URL} for a in HeadTextAd.objects.all()],
        'theme': theme.page_name if theme else 'index-1',
        'shipping': get_shipping_fee(),
        'payments': payment_flags(),
        'currencies': currencies,
        'currency': request.session.get('currency', getattr(settings, 'DEFAULT_CURRENCY', 'USD')),
        'cart_count': OrderDetails.objects.filter(order=cart).count() if cart else 0,
        'cart_id': cart.id if cart else None,
        'user': MeSerializer(request.user, context={'request': request}).data if request.user.is_authenticated else None,
        'static_url': request.build_absolute_uri(settings.STATIC_URL),
        'media_url': request.build_absolute_uri(settings.MEDIA_URL),
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def set_currency(request):
    code = request.data.get('currency') or request.data.get('code')
    if code:
        request.session['currency'] = code
    return Response({'currency': request.session.get('currency')})


@api_view(['GET'])
@permission_classes([AllowAny])
def home_data(request):
    ctx = {'request': request}
    deals = []
    for d in HomeAdDealTime.objects.all():
        deals.append({
            'id': d.id,
            'title': d.ad_title,
            'url': d.ad_URL,
            'image_url': abs_url(request, d.ad_mage),
            'price': getattr(d, 'PRDPrice', None),
            'discount_price': getattr(d, 'PRDDiscountPrice', None),
            'deal_time': getattr(d, 'PRDdealtime', None),
            'supplier_url': getattr(d, 'supplier_URL', None),
            'supplier': d.supplier.display_name if getattr(d, 'supplier', None) else '',
        })
    return Response({
        'super_categories': SuperCategorySerializer(SuperCategory.objects.all(), many=True, context=ctx).data,
        'main_categories': MainCategorySerializer(MainCategory.objects.all(), many=True, context=ctx).data,
        'carousels': [{'id': c.id, 'title': c.CARtitle, 'url': c.CARURL, 'image_url': abs_url(request, c.CARImage)} for c in Carousel.objects.all()],
        'ads_left': ad_list(request, HomeAdSidebar.objects.filter(image_position='Left')[:1]),
        'ads_right': ad_list(request, HomeAdSidebar.objects.filter(image_position='Right')[:1]),
        'ads_middle': ad_list(request, HomeAdMiddlebar.objects.all().order_by('?')[:6]),
        'ads_suppliers': ad_list(request, HomeAdSupplier.objects.all().order_by('?')[:8]),
        'ads_daily': ad_list(request, HomeAdDaily.objects.all().order_by('?')[:4]),
        'deal_time': deals,
        'products': ProductCardSerializer(live_products().order_by('?')[:20], many=True, context=ctx).data,
        'new_products': ProductCardSerializer(live_products().order_by('-date')[:8], many=True, context=ctx).data,
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def product_list(request):
    qs = live_products()
    q = request.GET.get('q') or request.GET.get('search')
    cat = request.GET.get('category')
    cat_type = request.GET.get('cat_type')
    cat_id = request.GET.get('cat_id')
    vendor = request.GET.get('vendor')
    order_by = request.GET.get('order_by') or '-id'
    if q:
        qs = qs.filter(Q(product_name__icontains=q) | Q(PRDtags__icontains=q))
        if cat and cat not in ('All Categories', 'All'):
            qs = qs.filter(product_supercategory__name=cat)
    mapping = {'super': 'product_supercategory', 'main': 'product_maincategory', 'sub': 'product_subcategory', 'mini': 'product_minicategor'}
    if cat_id and cat_type in mapping:
        qs = qs.filter(**{mapping[cat_type]: cat_id})
    if vendor:
        qs = qs.filter(Q(product_vendor__slug=vendor) | Q(product_vendor_id=vendor))
    try:
        qs = qs.order_by(order_by)
    except Exception:
        qs = qs.order_by('-id')
    limit = int(request.GET.get('num_products') or request.GET.get('limit') or 12)
    page = int(request.GET.get('page') or 1)
    start = (page - 1) * limit
    total = qs.count()
    return Response({
        'results': ProductCardSerializer(qs[start:start + limit], many=True, context={'request': request}).data,
        'count': total, 'page': page, 'max': start + limit >= total,
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def product_detail(request, slug):
    product = live_products().filter(PRDSlug=slug).first()
    if not product:
        return Response({'detail': 'Not found'}, status=404)
    related = live_products().filter(product_minicategor=product.product_minicategor).exclude(id=product.id)[:10]
    vendor_products = live_products().filter(product_vendor=product.product_vendor).exclude(id=product.id)[:10]
    ratings = ProductRating.objects.filter(PRDIProduct=product, active=True)
    total = ratings.count() or 1
    counts = {i: ratings.filter(rate=i).count() for i in range(1, 6)}
    return Response({
        'product': ProductDetailSerializer(product, context={'request': request}).data,
        'related': ProductCardSerializer(related, many=True, context={'request': request}).data,
        'vendor_products': ProductCardSerializer(vendor_products, many=True, context={'request': request}).data,
        'rating_bars': {str(i): round(counts[i] * 100 / total, 1) for i in range(1, 6)},
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def product_rate(request):
    product = Product.objects.filter(id=request.data.get('product_id')).first()
    if not product:
        return Response({'success': False}, status=400)
    profile = get_profile(request.user)
    rate = request.data.get('product_rate') or request.data.get('rate')
    comment = request.data.get('client_comment') or request.data.get('comment') or ''
    existing = ProductRating.objects.filter(PRDIProduct=product, client_name__user=request.user).first()
    if existing:
        existing.rate = rate
        existing.client_comment = comment
        existing.vendor = product.product_vendor
        existing.save()
    else:
        ProductRating.objects.create(
            PRDIProduct=product, vendor=product.product_vendor, rate=rate,
            client_name=profile, client_comment=comment,
        )
    ratings = ProductRating.objects.filter(PRDIProduct=product, active=True)
    total = ratings.count()
    avg = ratings.aggregate(s=Sum('rate'))['s'] or 0
    if total:
        product.feedbak_average = round((avg / total) * 20)
        product.feedbak_number = total
        product.save()
    return Response({'success': True, 'product_id': product.id, 'product_rate': rate})


@api_view(['GET'])
@permission_classes([AllowAny])
def category_list(request):
    ctx = {'request': request}
    return Response({
        'super': SuperCategorySerializer(SuperCategory.objects.all(), many=True, context=ctx).data,
        'main': MainCategorySerializer(MainCategory.objects.all(), many=True, context=ctx).data,
        'sub': SubCategorySerializer(SubCategory.objects.all(), many=True, context=ctx).data,
        'mini': MiniCategorySerializer(MiniCategory.objects.all(), many=True, context=ctx).data,
        'tree': CategoryTreeSerializer(SuperCategory.objects.all(), many=True, context=ctx).data,
        'shop_ads': ad_list(request, ShopAdSidebar.objects.all()),
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def vendor_list(request):
    qs = Profile.objects.filter(status='vendor', admission=True)
    limit = int(request.GET.get('num_vendors') or 12)
    page = int(request.GET.get('page') or 1)
    start = (page - 1) * limit
    total = qs.count()
    data = []
    for vnd in qs.order_by('-date')[start:start + limit]:
        item = ProfileSerializer(vnd, context={'request': request}).data
        item['product_count'] = live_products().filter(product_vendor=vnd).count()
        data.append(item)
    return Response({'results': data, 'count': total, 'max': start + limit >= total})


@api_view(['GET'])
@permission_classes([AllowAny])
def vendor_detail(request, slug):
    vendor = Profile.objects.filter(slug=slug, status='vendor').first()
    if not vendor:
        return Response({'detail': 'Not found'}, status=404)
    social = SocialLink.objects.filter(vendor_profile=vendor).first()
    return Response({
        'vendor': ProfileSerializer(vendor, context={'request': request}).data,
        'social': SocialLinkSerializer(social).data if social else {},
        'ads': ad_list(request, VendorDetailsAdImage.objects.all()),
        'products': ProductCardSerializer(live_products().filter(product_vendor=vendor)[:20], many=True, context={'request': request}).data,
    })


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def cart_view(request):
    profile = get_profile(request.user) if request.user.is_authenticated else None
    if request.method == 'POST':
        try:
            order, message = add_to_cart(
                request,
                request.data.get('product_id'),
                request.data.get('qyt') or request.data.get('quantity') or 1,
                request.data.get('name_variation') or request.data.get('size'),
            )
        except Product.DoesNotExist:
            return Response({'detail': 'this product not found !'}, status=404)
        if not order:
            return Response({'detail': message}, status=400)
        return Response({'detail': message, 'cart': OrderSerializer(order, context={'request': request}).data, 'cart_id': order.id})
    order = get_open_order(request)
    extra = {
        'shipping': get_shipping_fee(),
        'countries': CountrySerializer(Country.objects.all(), many=True).data,
        'payments': payment_flags(),
        'balance': getattr(profile, 'blance', 0) if profile else 0,
    }
    if not order:
        return Response({'items': [], 'count': 0, 'amount': 0, 'cart_id': None, **extra})
    return Response({'cart': OrderSerializer(order, context={'request': request}).data, 'cart_id': order.id, **extra})


@api_view(['POST'])
@permission_classes([AllowAny])
def cart_coupon(request):
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'Cart is empty'}, status=400)
    ok, message = apply_coupon(order, request.data.get('code'))
    return Response({'detail': message, 'ok': ok, 'cart': OrderSerializer(order, context={'request': request}).data})


@api_view(['DELETE', 'POST'])
@permission_classes([AllowAny])
def cart_remove(request, item_id):
    ok, message = remove_item(request, item_id)
    order = get_open_order(request)
    return Response({'detail': message, 'cart': OrderSerializer(order, context={'request': request}).data if order else None}, status=200 if ok else 400)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_billing(request):
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'There is no order for you to buy it '}, status=400)
    data = request.data
    shipping = get_shipping_fee()
    order.shipping = str(shipping)
    recalc_order(order)
    Payment.objects.filter(order=order).delete()
    Payment.objects.create(
        order=order,
        first_name=data.get('first_name', ''),
        last_name=data.get('last_name', ''),
        country=data.get('country', ''),
        country_code=data.get('country_code', ''),
        state=data.get('state', ''),
        street_address=data.get('street') or data.get('street_address', ''),
        post_code=data.get('ZIP') or data.get('post_code', ''),
        City=data.get('city') or data.get('City', ''),
        Email_Address=data.get('email_address') or request.user.email,
        phone=data.get('phone', ''),
        payment_method=data.get('payment_method', ''),
    )
    profile = get_profile(request.user)
    return Response({
        'cart': OrderSerializer(order, context={'request': request}).data,
        'payments': payment_flags(),
        'balance': profile.blance if profile else 0,
        'shipping': shipping,
    })


def complete_order(order, method='cash'):
    order.is_finished = True
    if order.status == 'PENDING':
        order.status = 'Underway'
    pay = Payment.objects.filter(order=order).first()
    if pay:
        pay.payment_method = method
        pay.save()
    for item in OrderDetails.objects.filter(order=order):
        if item.product and item.product.available is not None:
            item.product.available = max(0, int(item.product.available or 0) - int(item.quantity or 0))
            item.product.save()
    for so in OrderSupplier.objects.filter(order=order):
        so.is_finished = True
        so.status = order.status
        so.save()
    order.save()
    return order


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_cash(request):
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'no order'}, status=400)
    complete_order(order, 'cash')
    return Response({'detail': 'Order placed', 'order_id': order.id, 'success': True})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_balance(request):
    order = get_open_order(request)
    profile = get_profile(request.user)
    if not order or not profile:
        return Response({'detail': 'no order'}, status=400)
    amount = float(order.amount or 0)
    if float(profile.blance or 0) < amount:
        return Response({'detail': 'Insufficient balance'}, status=400)
    profile.blance = float(profile.blance or 0) - amount
    profile.save()
    complete_order(order, 'balance')
    return Response({'detail': 'Paid by balance', 'order_id': order.id})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_stripe(request):
    import stripe
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'no order'}, status=400)
    stripe.api_key = settings.STRIPE_SECRET_KEY
    domain = request.data.get('success_base') or 'http://localhost:5173/'
    session = stripe.checkout.Session.create(
        payment_method_types=['card'],
        line_items=[{
            'price_data': {
                'currency': 'usd',
                'unit_amount': int(float(order.amount or 0) * 100),
                'product_data': {'name': f'Order Number :{order.id}'},
            },
            'quantity': 1,
        }],
        metadata={'order_id': order.id},
        mode='payment',
        success_url=domain + 'order/success/?session_id={CHECKOUT_SESSION_ID}',
        cancel_url=domain + 'order/cancel/',
    )
    return Response({'id': session.id, 'url': session.url})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_razorpay(request):
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'no order'}, status=400)
    complete_order(order, 'razorpay')
    return Response({
        'key_id': getattr(settings, 'RAZORPAY_KEY_ID', ''),
        'amount': int(float(order.amount or 0) * 100),
        'order_id': order.id,
        'detail': 'Razorpay order registered',
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_paypal(request):
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'no order'}, status=400)
    complete_order(order, 'paypal')
    return Response({
        'client_id': getattr(settings, 'PAYPAL_CLIENT_ID', ''),
        'order_id': order.id,
        'success': True,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_paymob(request):
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'no order'}, status=400)
    complete_order(order, 'paymob')
    return Response({'order_id': order.id, 'iframe': True, 'success': True})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout_fatoorah(request):
    order = get_open_order(request)
    if not order:
        return Response({'detail': 'no order'}, status=400)
    complete_order(order, 'fatoorah')
    return Response({'order_id': order.id, 'success': True})


@api_view(['POST'])
@permission_classes([AllowAny])
def cart_update(request):
    order = get_open_order(request)
    item_id = request.data.get('item_id')
    quantity = int(request.data.get('quantity') or 1)
    item = OrderDetails.objects.filter(id=item_id, order=order).first() if order else None
    if not item:
        return Response({'detail': 'item not found'}, status=404)
    available = int(item.product.available or 0) if item.product else quantity
    item.quantity = max(1, min(quantity, available or quantity))
    item.save()
    supplier_item = OrderDetailsSupplier.objects.filter(order_details=item).first()
    if supplier_item:
        supplier_item.quantity = item.quantity
        supplier_item.save()
    recalc_order(order)
    return Response({'detail': 'cart updated', 'cart': OrderSerializer(order, context={'request': request}).data, 'cart_id': order.id})


def _captcha_ok(data):
    key = data.get('captcha_key') or data.get('captcha_0')
    value = data.get('captcha') or data.get('captcha_1')
    if not key or not value:
        return False
    try:
        from captcha.models import CaptchaStore
        row = CaptchaStore.objects.filter(hashkey=key).first()
        if not row:
            return False
        ok = str(row.response).lower() == str(value).lower()
        row.delete()
        return ok
    except Exception:
        return False


@api_view(['GET'])
@permission_classes([AllowAny])
def captcha_new(request):
    from captcha.models import CaptchaStore
    from captcha.helpers import captcha_image_url
    key = CaptchaStore.generate_key()
    return Response({
        'captcha_key': key,
        'image_url': request.build_absolute_uri(captcha_image_url(key)),
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset(request):
    if request.data.get('captcha_key') or request.data.get('captcha'):
        if not _captcha_ok(request.data):
            return Response({'detail': 'Invalid captcha'}, status=400)
    email = request.data.get('email')
    user = User.objects.filter(email=email).first()
    payload = {'detail': 'If this email exists, reset instructions were sent.'}
    if user:
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        base = request.data.get('reset_base') or 'http://localhost:5173/'
        reset_url = f'{base}password-confirm/{uid}/{token}/'
        try:
            send_mail(
                'Reset your Nest password',
                f'Use this link to reset your password: {reset_url}',
                getattr(settings, 'DEFAULT_FROM_EMAIL', None) or 'noreply@localhost',
                [user.email],
                fail_silently=True,
            )
        except Exception:
            pass
        if settings.DEBUG:
            payload['reset_url'] = reset_url
    return Response(payload)


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_confirm(request, uidb64, token):
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except Exception:
        return Response({'detail': 'Invalid reset link'}, status=400)
    if not default_token_generator.check_token(user, token):
        return Response({'detail': 'Invalid or expired token'}, status=400)
    password = request.data.get('new_password') or request.data.get('new_password1')
    password2 = request.data.get('new_password2') or password
    if not password or password != password2:
        return Response({'detail': 'Passwords do not match'}, status=400)
    user.set_password(password)
    user.save()
    return Response({'detail': 'Password successfully changed!'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_order(request, order_id):
    order = Order.objects.filter(id=order_id, user=request.user).first()
    if not order:
        return Response({'detail': 'not found'}, status=404)
    order.status = 'Refunded'
    order.save()
    return Response({'detail': 'Order cancelled', 'order': OrderSerializer(order, context={'request': request}).data})


@api_view(['POST'])
@permission_classes([AllowAny])
def register_customer(request):
    ser = RegisterSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    user = ser.save()
    return Response({'detail': 'Congratulations {}, your account has been created .'.format(user.username), **jwt_pair(user)})


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = None
    try:
        found = User.objects.get(email=username)
        user = authenticate(username=found.username, password=password)
    except User.DoesNotExist:
        user = authenticate(username=username, password=password)
    if not user:
        return Response({'detail': ' username or password is incorrect'}, status=400)
    attach_user_to_guest_cart(request, user)
    return Response({
        'detail': f'Welcome {username} You are logged in successfully',
        'role': user_role(user),
        **jwt_pair(user),
        'user': MeSerializer(user, context={'request': request}).data,
    })


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def me_view(request):
    profile = get_profile(request.user)
    if request.method == 'GET':
        return Response(MeSerializer(request.user, context={'request': request}).data)
    user = request.user
    user.first_name = request.data.get('first_name', user.first_name)
    user.last_name = request.data.get('last_name', user.last_name)
    user.save()
    if profile:
        for field in ('display_name', 'bio', 'mobile_number', 'city', 'address', 'post_code', 'country', 'state'):
            if field in request.data:
                setattr(profile, field, request.data.get(field))
        if request.FILES.get('image'):
            profile.image = request.FILES['image']
        profile.save()
    return Response({'detail': 'Your Profile Info Has Been Saved !', 'user': MeSerializer(user, context={'request': request}).data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    if not user.check_password(request.data.get('old_password')):
        return Response({'detail': 'Please correct the error below.'}, status=400)
    p1 = request.data.get('new_password1') or request.data.get('new_password')
    p2 = request.data.get('new_password2') or p1
    if p1 != p2:
        return Response({'detail': 'Passwords do not match'}, status=400)
    user.set_password(p1)
    user.save()
    return Response({'detail': 'Password successfully changed!'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_orders(request):
    qs = Order.objects.filter(user=request.user, is_finished=True).order_by('-order_date')
    limit = int(request.GET.get('num_products') or 10)
    page = int(request.GET.get('page') or 1)
    start = (page - 1) * limit
    total = qs.count()
    return Response({
        'results': OrderSerializer(qs[start:start + limit], many=True, context={'request': request}).data,
        'count': total, 'max': start + limit >= total,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_order_detail(request, order_id):
    order = Order.objects.filter(id=order_id, user=request.user).first()
    if not order:
        return Response({'detail': "You don't have permission to access this page !"}, status=403)
    if not order.is_finished:
        return Response({'redirect': 'cart'}, status=400)
    return Response(OrderSerializer(order, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def order_tracking(request):
    order = Order.objects.filter(id=request.GET.get('order_id')).first()
    if not order:
        return Response({'detail': 'Order not found'}, status=404)
    return Response(OrderSerializer(order, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def downloads(request):
    files = {}
    for order in Order.objects.filter(user=request.user, is_finished=True):
        for item in OrderDetails.objects.filter(order=order):
            digital = getattr(item.product, 'digital_file', None)
            if digital:
                files[str(order.id)] = {'filename': digital.name.split('/')[-1], 'url': abs_url(request, digital), 'order_id': order.id}
    return Response({'files': files})


@api_view(['GET'])
@permission_classes([AllowAny])
def blog_list(request):
    qs = Post.objects.all()
    slug = request.GET.get('category')
    if slug:
        qs = qs.filter(post_supercategory__slug=slug)
    page = int(request.GET.get('page') or 1)
    posts = qs[(page - 1) * 16: page * 16]
    return Response({
        'results': PostSerializer(posts, many=True, context={'request': request}).data,
        'count': qs.count(),
        'categories': SuperCategorySerializer(SuperCategory.objects.all(), many=True, context={'request': request}).data,
    })


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def blog_detail(request, slug):
    post = Post.objects.filter(post_Slug=slug).first()
    if not post:
        return Response({'detail': 'Not found'}, status=404)
    if request.method == 'POST':
        Comment.objects.create(
            name=request.data.get('name'), email=request.data.get('email'), body=request.data.get('body'),
            post=post, profile=get_profile(request.user) if request.user.is_authenticated else None,
        )
        return Response({'detail': 'Comment added'})
    post.views = (post.views or 0) + 1
    post.save()
    return Response({
        'post': PostSerializer(post, context={'request': request}).data,
        'comments': CommentSerializer(Comment.objects.filter(post=post, active=True), many=True).data,
        'related': PostSerializer(Post.objects.exclude(id=post.id).order_by('?')[:4], many=True, context={'request': request}).data,
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def page_detail(request, slug):
    page = PagesList.objects.filter(slug=slug, active=True).first()
    if not page:
        return Response({'detail': 'Not found'}, status=404)
    return Response(PageSerializer(page).data)


@api_view(['POST'])
@permission_classes([AllowAny])
def contact_submit(request):
    MessagesList.objects.create(
        name=request.data.get('name'), email=request.data.get('email'), phone=request.data.get('phone'),
        subject=request.data.get('subject'), message=request.data.get('message'),
    )
    return Response({'detail': 'Your Message has been sent'})


@api_view(['POST'])
@permission_classes([AllowAny])
def newsletter_subscribe(request):
    value = request.data.get('value') or request.data.get('email')
    if not value:
        return Response({'success': False, 'data': None})
    if Newsletter.objects.filter(email=value).exists():
        return Response({'success': True, 'message': 'The email is already subscribed.', 'alert': 'danger', 'mark': 'cross'})
    Newsletter.objects.create(email=value)
    return Response({'success': True, 'message': 'Subscribe to newsletter successfully!', 'alert': 'success', 'mark': 'check'})


@api_view(['POST'])
@permission_classes([AllowAny])
def vendor_register(request):
    ser = VendorRegisterSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    user = ser.save()
    return Response({'detail': f'Congratulations {user.username}, your account has been created .'})


@api_view(['POST'])
@permission_classes([AllowAny])
def vendor_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    profile = (
        Profile.objects.filter(user__username=username).first()
        or Profile.objects.filter(user__email=username).first()
    )
    if not profile:
        return Response({'detail': ' username or password is incorrect'}, status=400)
    is_staff_user = profile.user.is_staff or profile.user.is_superuser
    if profile.status != 'vendor' and not is_staff_user:
        return Response({'detail': ' username or password is incorrect'}, status=400)
    if profile.status == 'vendor' and not profile.admission and not is_staff_user:
        return Response({'detail': 'Your account is being reviewed by the administrator.'}, status=403)
    user = authenticate(username=profile.user.username, password=password)
    if not user:
        return Response({'detail': ' username or password is incorrect'}, status=400)
    return Response({
        'detail': f'Welcome {username}, You are logged in successfully',
        'role': user_role(user),
        **jwt_pair(user),
        'user': MeSerializer(user, context={'request': request}).data,
    })


@api_view(['GET'])
@permission_classes([IsVendor])
def vendor_dashboard(request):
    vendor = vendor_of(request.user)
    orders = OrderSupplier.objects.filter(vendor=vendor).exclude(status='PENDING')
    products = Product.objects.filter(product_vendor=vendor)
    if hasattr(Product, 'PRDISactive'):
        products = products.filter(PRDISactive=True)
    today = date.today()
    product_counts, order_counts = [], []
    for i in range(1, 13):
        product_counts.append(Product.objects.filter(product_vendor=vendor, date__year=today.year, date__month=i).count())
        order_counts.append(OrderSupplier.objects.filter(vendor=vendor, order_date__year=today.year, order_date__month=i).exclude(status='PENDING').count())
    return Response({
        'vendor': ProfileSerializer(vendor, context={'request': request}).data,
        'orders_count': orders.count(),
        'products_count': products.count(),
        'underway_count': OrderSupplier.objects.filter(vendor=vendor, status='Underway').count(),
        'balance': vendor.blance,
        'requested': vendor.requested,
        'product_count_list': product_counts,
        'order_count_list': order_counts,
        'latest_orders': VendorOrderSerializer(orders[:8], many=True, context={'request': request}).data,
        'latest_products': ProductCardSerializer(products.order_by('-date')[:8], many=True, context={'request': request}).data,
    })


def save_vendor_product(vendor, data, files, instance=None):
    product = instance or Product(product_vendor=vendor)
    mapping = {
        'product_name': 'product_name', 'product_description': 'product_description', 'content': 'content',
        'PRDPrice': 'PRDPrice', 'PRDDiscountPrice': 'PRDDiscountPrice', 'available': 'available',
        'pieces': 'pieces', 'promotional': 'promotional', 'width': 'width', 'height': 'height',
        'PRDWeight': 'PRDWeight', 'PRDSKU': 'PRDSKU', 'PRDtags': 'PRDtags',
    }
    for src, dest in mapping.items():
        if src in data and hasattr(product, dest):
            setattr(product, dest, data.get(src))
    for fk, model in (
        ('product_supercategory', SuperCategory), ('product_maincategory', MainCategory),
        ('product_subcategory', SubCategory), ('product_minicategor', MiniCategory),
    ):
        if data.get(fk):
            setattr(product, fk, model.objects.filter(id=data.get(fk)).first())
    if 'PRDISactive' in data:
        product.PRDISactive = str(data.get('PRDISactive')) in ['1', 'true', 'True', True]
    for img in ('product_image', 'additional_image_1', 'additional_image_2', 'additional_image_3', 'additional_image_4', 'digital_file'):
        if files.get(img):
            setattr(product, img, files.get(img))
    product.save()
    sizes = data.get('sizes') or []
    if isinstance(sizes, str):
        sizes = [s.strip() for s in sizes.split(',') if s]
    for name in ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL']:
        val = data.get(name)
        if val and 'Delete' not in str(val):
            sizes.append(name)
        elif val and 'Delete' in str(val):
            ProductSize.objects.filter(PRDIProduct=product, name_variation=name).delete()
    for name in sizes:
        if name:
            ProductSize.objects.get_or_create(PRDIProduct=product, name_variation=name)
    return product


@api_view(['GET', 'POST'])
@permission_classes([IsVendor])
def vendor_products(request):
    vendor = vendor_of(request.user)
    if request.method == 'GET':
        qs = Product.objects.filter(product_vendor=vendor)
        q = request.GET.get('q')
        if q:
            qs = qs.filter(product_name__icontains=q)
        return Response(ProductDetailSerializer(qs.order_by('-id'), many=True, context={'request': request}).data)
    product = save_vendor_product(vendor, request.data, request.FILES)
    return Response(ProductDetailSerializer(product, context={'request': request}).data, status=201)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsVendor])
def vendor_product_detail(request, pk):
    vendor = vendor_of(request.user)
    product = Product.objects.filter(id=pk, product_vendor=vendor).first()
    if not product:
        return Response({'detail': 'Not found'}, status=404)
    if request.method == 'GET':
        return Response(ProductDetailSerializer(product, context={'request': request}).data)
    if request.method == 'DELETE':
        product.PRDISDeleted = True
        product.save()
        return Response({'detail': 'removed'})
    product = save_vendor_product(vendor, request.data, request.FILES, instance=product)
    return Response(ProductDetailSerializer(product, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsVendor])
def vendor_orders(request):
    vendor = vendor_of(request.user)
    qs = OrderSupplier.objects.filter(vendor=vendor).exclude(status='PENDING')
    return Response(VendorOrderSerializer(qs, many=True, context={'request': request}).data)


@api_view(['GET', 'PATCH'])
@permission_classes([IsVendor])
def vendor_order_detail(request, pk):
    vendor = vendor_of(request.user)
    order = OrderSupplier.objects.filter(id=pk, vendor=vendor).first()
    if not order:
        return Response({'detail': 'Not found'}, status=404)
    if request.method == 'PATCH' and request.data.get('status'):
        order.status = request.data.get('status')
        order.save()
    return Response(VendorOrderSerializer(order, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsVendor])
def vendor_reviews(request):
    vendor = vendor_of(request.user)
    qs = ProductRating.objects.filter(vendor=vendor)
    return Response([{
        'id': r.id, 'product': r.PRDIProduct.product_name if r.PRDIProduct else '',
        'rate': r.rate, 'comment': r.client_comment,
        'client': r.client_name.user.username if r.client_name and r.client_name.user else '',
        'date': r.rating_date, 'active': r.active,
    } for r in qs])


@api_view(['GET', 'PUT'])
@permission_classes([IsVendor])
def vendor_bank(request):
    vendor = vendor_of(request.user)
    obj, _ = BankAccount.objects.get_or_create(vendor_profile=vendor)
    if request.method == 'PUT':
        ser = BankAccountSerializer(obj, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data)
    return Response(BankAccountSerializer(obj).data)


@api_view(['GET', 'PUT'])
@permission_classes([IsVendor])
def vendor_social(request):
    vendor = vendor_of(request.user)
    obj, _ = SocialLink.objects.get_or_create(vendor_profile=vendor)
    if request.method == 'PUT':
        ser = SocialLinkSerializer(obj, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data)
    return Response(SocialLinkSerializer(obj).data)


@api_view(['GET', 'POST'])
@permission_classes([IsVendor])
def vendor_payments(request):
    vendor = vendor_of(request.user)
    if request.method == 'POST':
        amount = float(request.data.get('request_amount') or 0)
        method = request.data.get('method') or 'Bank'
        if amount <= 0 or float(vendor.blance or 0) < amount:
            return Response({'detail': 'invalid amount'}, status=400)
        VendorPayments.objects.create(
            vendor_profile=request.user, request_amount=amount, fee=round(amount * 0.05, 2),
            method=method, description=request.data.get('description', ''),
        )
        vendor.blance = float(vendor.blance or 0) - amount
        vendor.requested = float(vendor.requested or 0) + amount
        vendor.save()
        return Response({'detail': 'Payment request submitted'})
    return Response(VendorPaymentSerializer(VendorPayments.objects.filter(vendor_profile=request.user), many=True).data)


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsVendor])
def vendor_me(request):
    vendor = vendor_of(request.user)
    if not vendor:
        return Response({'detail': 'Vendor profile not found'}, status=404)
    if request.method == 'GET':
        data = ProfileSerializer(vendor, context={'request': request}).data
        user = request.user
        data['username'] = user.username
        data['email'] = user.email
        data['first_name'] = user.first_name
        data['last_name'] = user.last_name
        data['phone'] = vendor.mobile_number or ''
        data['shop_name'] = vendor.display_name or user.username
        data['shop_description'] = vendor.bio or ''
        return Response(data)
    user = request.user
    if request.FILES.get('image'):
        vendor.image = request.FILES['image']
    vendor_fields = {
        'display_name': 'shop_name', 'bio': 'shop_description',
        'mobile_number': 'phone', 'address': 'address', 'city': 'city',
        'post_code': 'post_code', 'country': 'country', 'state': 'state',
    }
    for profile_field, aliases in vendor_fields.items():
        for source in [profile_field] + ([aliases] if isinstance(aliases, str) else []):
            if source in request.data and request.data.get(source) not in (None, ''):
                setattr(vendor, profile_field, request.data.get(source))
                break
    if 'shop_name' in request.data and not request.data.get('display_name'):
        vendor.display_name = request.data['shop_name']
    if 'shop_description' in request.data and not request.data.get('bio'):
        vendor.bio = request.data['shop_description']
    if 'phone' in request.data and not request.data.get('mobile_number'):
        vendor.mobile_number = request.data['phone']
    vendor.save()
    if 'first_name' in request.data:
        user.first_name = request.data.get('first_name') or user.first_name
    if 'last_name' in request.data:
        user.last_name = request.data.get('last_name') or user.last_name
    if 'email' in request.data:
        user.email = request.data.get('email') or user.email
    user.save()
    data = ProfileSerializer(vendor, context={'request': request}).data
    data['username'] = user.username
    data['email'] = user.email
    data['first_name'] = user.first_name
    data['last_name'] = user.last_name
    data['phone'] = vendor.mobile_number or ''
    data['shop_name'] = vendor.display_name or user.username
    data['shop_description'] = vendor.bio or ''
    return Response({'detail': 'Profile saved', **data})


@api_view(['GET'])
@permission_classes([IsVendor])
def vendor_categories_ajax(request):
    super_id = request.GET.get('super')
    main_id = request.GET.get('main')
    sub_id = request.GET.get('sub')
    ctx = {'request': request}
    if super_id:
        return Response(MainCategorySerializer(MainCategory.objects.filter(super_category_id=super_id), many=True, context=ctx).data)
    if main_id:
        return Response(SubCategorySerializer(SubCategory.objects.filter(main_category_id=main_id), many=True, context=ctx).data)
    if sub_id:
        return Response(MiniCategorySerializer(MiniCategory.objects.filter(sub_category_id=sub_id), many=True, context=ctx).data)
    return Response(SuperCategorySerializer(SuperCategory.objects.all(), many=True, context=ctx).data)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard(request):
    today = date.today()
    product_counts, order_counts = [], []
    for i in range(1, 13):
        product_counts.append(Product.objects.filter(date__year=today.year, date__month=i).count())
        order_counts.append(Order.objects.filter(order_date__year=today.year, order_date__month=i, is_finished=True).count())
    return Response({
        'users': User.objects.count(),
        'vendors': Profile.objects.filter(status='vendor').count(),
        'pending_vendors': Profile.objects.filter(status='vendor', admission=False).count(),
        'products': Product.objects.count(),
        'orders': Order.objects.filter(is_finished=True).count(),
        'messages': MessagesList.objects.count(),
        'product_count_list': product_counts,
        'order_count_list': order_counts,
        'latest_orders': OrderSerializer(Order.objects.filter(is_finished=True)[:10], many=True, context={'request': request}).data,
        'latest_products': ProductCardSerializer(Product.objects.all().order_by('-id')[:8], many=True, context={'request': request}).data,
    })


class AdminModelViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUser]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]

    def get_serializer_class(self):
        return model_serializer_factory(self.queryset.model)


def admin_viewset(model, search=None, ordering='-id'):
    class VS(AdminModelViewSet):
        queryset = model.objects.all().order_by(ordering)
        search_fields = search or []
    VS.__name__ = f'{model.__name__}AdminViewSet'
    return VS


class UserAdminViewSet(AdminModelViewSet):
    queryset = User.objects.all().order_by('-id')
    search_fields = ['username', 'email']

    def perform_create(self, serializer):
        user = serializer.save()
        pwd = self.request.data.get('password')
        if pwd:
            user.set_password(pwd)
            user.save()

    def perform_update(self, serializer):
        user = serializer.save()
        pwd = self.request.data.get('password')
        if pwd:
            user.set_password(pwd)
            user.save()


ADMIN_MODELS = {
    'users': User, 'profiles': Profile, 'products': Product, 'orders': Order,
    'vendor-orders': OrderSupplier, 'coupons': Coupon, 'payments': Payment,
    'countries': Country, 'super-categories': SuperCategory, 'main-categories': MainCategory,
    'sub-categories': SubCategory, 'mini-categories': MiniCategory, 'posts': Post,
    'comments': Comment, 'pages': PagesList, 'messages': MessagesList,
    'newsletters': Newsletter, 'site-settings': SiteSetting, 'social-settings': SocailLinks,
    'contact-info': ContactInfo, 'support': SupportNumber, 'themes': HomePageTheme,
    'carousels': Carousel, 'home-ads-sidebar': HomeAdSidebar, 'home-ads-middle': HomeAdMiddlebar,
    'home-ads-supplier': HomeAdSupplier, 'home-ads-daily': HomeAdDaily,
    'home-ads-deal': HomeAdDealTime, 'vendor-ads': VendorDetailsAdImage,
    'shop-ads': ShopAdSidebar, 'hot-deals': HotDealAd, 'head-ads': HeadTextAd,
    'vendor-payments': VendorPayments, 'ratings': ProductRating,
    'bank-accounts': BankAccount, 'vendor-social': SocialLink,
    'groups': Group, 'currencies': Currency,
}


@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_schema(request, slug):
    model = ADMIN_MODELS.get(slug)
    if not model:
        return Response({'detail': 'Unknown resource'}, status=404)
    skip = {'id', 'password', 'last_login', 'date_joined', 'logentry'}
    fields = []
    for f in model._meta.fields:
        if not getattr(f, 'editable', True) or f.auto_created or f.name in skip:
            continue
        if f.name.endswith('_ptr'):
            continue
        kind = 'text'
        internal = f.get_internal_type()
        if internal in ('BooleanField', 'NullBooleanField'):
            kind = 'checkbox'
        elif internal in ('IntegerField', 'PositiveIntegerField', 'FloatField', 'DecimalField', 'BigIntegerField'):
            kind = 'number'
        elif internal in ('DateTimeField',):
            kind = 'datetime-local'
        elif internal in ('DateField',):
            kind = 'date'
        elif internal in ('TextField',):
            kind = 'textarea'
        elif internal in ('ImageField', 'FileField'):
            kind = 'file'
        elif internal in ('EmailField',):
            kind = 'email'
        elif f.choices:
            kind = 'select'
        fields.append({
            'name': f.name,
            'label': str(f.verbose_name),
            'type': kind,
            'required': not f.blank,
            'choices': [{'value': c[0], 'label': str(c[1])} for c in (f.choices or [])],
        })
    if model is User:
        fields.append({'name': 'password', 'label': 'Password', 'type': 'password', 'required': False, 'choices': []})
    return Response({'resource': slug, 'fields': fields})
ProfileAdminViewSet = admin_viewset(Profile, ['user__username', 'display_name'])
ProductAdminViewSet = admin_viewset(Product, ['product_name', 'PRDSlug'])
OrderAdminViewSet = admin_viewset(Order)
OrderSupplierAdminViewSet = admin_viewset(OrderSupplier)
CouponAdminViewSet = admin_viewset(Coupon, ['code'])
PaymentAdminViewSet = admin_viewset(Payment)
CountryAdminViewSet = admin_viewset(Country, ['name_country'])
SuperCategoryAdminViewSet = admin_viewset(SuperCategory, ['name'])
MainCategoryAdminViewSet = admin_viewset(MainCategory, ['name'])
SubCategoryAdminViewSet = admin_viewset(SubCategory, ['name'])
MiniCategoryAdminViewSet = admin_viewset(MiniCategory, ['name'])
PostAdminViewSet = admin_viewset(Post, ['title'])
CommentAdminViewSet = admin_viewset(Comment)
PageAdminViewSet = admin_viewset(PagesList, ['name'])
MessageAdminViewSet = admin_viewset(MessagesList, ['name', 'email', 'subject'])
NewsletterAdminViewSet = admin_viewset(Newsletter, ['email'])
SiteSettingAdminViewSet = admin_viewset(SiteSetting)
SocialAdminViewSet = admin_viewset(SocailLinks)
ContactInfoAdminViewSet = admin_viewset(ContactInfo)
SupportAdminViewSet = admin_viewset(SupportNumber)
ThemeAdminViewSet = admin_viewset(HomePageTheme)
CarouselAdminViewSet = admin_viewset(Carousel)
HomeAdSidebarAdminViewSet = admin_viewset(HomeAdSidebar)
HomeAdMiddlebarAdminViewSet = admin_viewset(HomeAdMiddlebar)
HomeAdSupplierAdminViewSet = admin_viewset(HomeAdSupplier)
HomeAdDailyAdminViewSet = admin_viewset(HomeAdDaily)
HomeAdDealTimeAdminViewSet = admin_viewset(HomeAdDealTime)
VendorAdAdminViewSet = admin_viewset(VendorDetailsAdImage)
ShopAdAdminViewSet = admin_viewset(ShopAdSidebar)
HotDealAdminViewSet = admin_viewset(HotDealAd)
HeadTextAdminViewSet = admin_viewset(HeadTextAd)
VendorPaymentAdminViewSet = admin_viewset(VendorPayments)
ProductRatingAdminViewSet = admin_viewset(ProductRating)
BankAccountAdminViewSet = admin_viewset(BankAccount)
SocialLinkAdminViewSet = admin_viewset(SocialLink)


class GroupAdminViewSet(AdminModelViewSet):
    queryset = Group.objects.all().order_by('name')
    search_fields = ['name']

    def get_serializer_class(self):
        class GroupSerializer(serializers.ModelSerializer):
            permissions = serializers.PrimaryKeyRelatedField(
                many=True,
                queryset=Permission.objects.select_related('content_type').all(),
                required=False,
            )

            class Meta:
                model = Group
                fields = '__all__'

            def to_representation(self, instance):
                data = super().to_representation(instance)
                data['permissions'] = [
                    {
                        'id': p.id,
                        'name': p.name,
                        'codename': p.codename,
                        'content_type': {
                            'app_label': p.content_type.app_label,
                            'model': p.content_type.model,
                        } if p.content_type else None,
                    }
                    for p in instance.permissions.select_related('content_type').all()
                ]
                return data

            def create(self, validated_data):
                perms = validated_data.pop('permissions', None)
                instance = super().create(validated_data)
                if perms is not None:
                    instance.permissions.set(perms)
                return instance

            def update(self, instance, validated_data):
                perms = validated_data.pop('permissions', None)
                instance = super().update(instance, validated_data)
                if perms is not None:
                    instance.permissions.set(perms)
                return instance

        GroupSerializer.__name__ = 'GroupAdminSerializer'
        return GroupSerializer


@api_view(['GET'])
@permission_classes([IsAdminUser])
def group_permissions_list(request):
    perms = Permission.objects.select_related('content_type').all().order_by(
        'content_type__app_label', 'content_type__model', 'codename'
    )
    return Response([
        {
            'id': p.id,
            'name': p.name,
            'codename': p.codename,
            'content_type': {
                'app_label': p.content_type.app_label,
                'model': p.content_type.model,
            } if p.content_type else None,
        }
        for p in perms
    ])


class CurrencyAdminViewSet(AdminModelViewSet):
    queryset = Currency.objects.all().order_by('name')
    search_fields = ['code', 'name']
    lookup_field = 'code'
