from django.contrib.auth.models import User
from rest_framework import serializers
from accounts.models import Profile, BankAccount, SocialLink
from products.models import Product, ProductImage, ProductRating, ProductSize
from categories.models import SuperCategory, MainCategory, SubCategory, MiniCategory
from orders.models import (
    Order, OrderDetails, Coupon, Payment, Country,
    OrderSupplier, OrderDetailsSupplier,
)
from settings.models import SiteSetting
from blog.models import Post, Comment
from pages.models import PagesList
from payments.models import VendorPayments
from .utils import abs_url, user_role


def pick(obj, *names, default=None):
    for name in names:
        if hasattr(obj, name):
            return getattr(obj, name)
    return default


g = pick


class UserMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'is_staff', 'is_superuser', 'is_active')


class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    image_url = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name', 'display_name', 'bio',
            'mobile_number', 'address', 'city', 'post_code', 'country', 'state',
            'status', 'admission', 'code', 'referrals', 'blance', 'requested',
            'slug', 'image', 'image_url', 'role', 'date', 'date_update',
        )
        read_only_fields = ('status', 'admission', 'code', 'referrals', 'blance', 'requested', 'slug')

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.image)

    def get_role(self, obj):
        return user_role(obj.user) if obj.user else 'guest'


class SuperCategorySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = SuperCategory
        fields = ('id', 'name', 'slug', 'image_url', 'category_image')

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.category_image)


class MainCategorySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    super_category_name = serializers.CharField(source='super_category.name', read_only=True)

    class Meta:
        model = MainCategory
        fields = ('id', 'name', 'slug', 'super_category', 'super_category_name', 'image_url', 'category_image')

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.category_image)


class SubCategorySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = SubCategory
        fields = ('id', 'name', 'slug', 'main_category', 'image_url', 'category_image')

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.category_image)


class MiniCategorySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = MiniCategory
        fields = ('id', 'name', 'slug', 'sub_category', 'image_url', 'category_image')

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.category_image)


class CategoryTreeSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    main_categories = serializers.SerializerMethodField()

    class Meta:
        model = SuperCategory
        fields = ('id', 'name', 'slug', 'image_url', 'main_categories')

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.category_image)

    def get_main_categories(self, obj):
        request = self.context.get('request')
        data = []
        for main in MainCategory.objects.filter(super_category=obj):
            subs = []
            for sub in SubCategory.objects.filter(main_category=main):
                item = SubCategorySerializer(sub, context={'request': request}).data
                item['mini_categories'] = MiniCategorySerializer(
                    MiniCategory.objects.filter(sub_category=sub), many=True, context={'request': request}
                ).data
                subs.append(item)
            main_data = MainCategorySerializer(main, context={'request': request}).data
            main_data['sub_categories'] = subs
            data.append(main_data)
        return data


class ProductCardSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    vendor_name = serializers.SerializerMethodField()
    vendor_slug = serializers.SerializerMethodField()
    super_category_name = serializers.SerializerMethodField()
    super_category_slug = serializers.SerializerMethodField()
    slug = serializers.SerializerMethodField()
    price = serializers.SerializerMethodField()
    discount_price = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    reviews = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            'id', 'product_name', 'slug', 'price', 'discount_price', 'promotional',
            'rating', 'reviews', 'available', 'image_url', 'vendor_name',
            'vendor_slug', 'super_category_name', 'super_category_slug', 'date',
        )

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), g(obj, 'product_image'))

    def get_vendor_name(self, obj):
        vendor = g(obj, 'product_vendor')
        if not vendor:
            return ''
        return vendor.display_name or (vendor.user.username if vendor.user else '')

    def get_vendor_slug(self, obj):
        vendor = g(obj, 'product_vendor')
        return vendor.slug if vendor else ''

    def get_super_category_name(self, obj):
        cat = g(obj, 'product_supercategory')
        return cat.name if cat else ''

    def get_super_category_slug(self, obj):
        cat = g(obj, 'product_supercategory')
        return cat.slug if cat else ''

    def get_slug(self, obj):
        return g(obj, 'PRDSlug', 'PRDSlug')

    def get_price(self, obj):
        return g(obj, 'PRDPrice', 'PRDPrice')

    def get_discount_price(self, obj):
        return g(obj, 'PRDDiscountPrice', 'PRDDiscountPrice')

    def get_rating(self, obj):
        return g(obj, 'feedbak_average', 'feedbak_average') or 0

    def get_reviews(self, obj):
        return g(obj, 'feedbak_number', 'feedbak_number') or 0


class ProductDetailSerializer(ProductCardSerializer):
    additional_images = serializers.SerializerMethodField()
    sizes = serializers.SerializerMethodField()
    ratings = serializers.SerializerMethodField()
    vendor = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    content = serializers.SerializerMethodField()
    sku = serializers.SerializerMethodField()
    weight = serializers.SerializerMethodField()
    width = serializers.FloatField(read_only=True)
    height = serializers.FloatField(read_only=True)
    pieces = serializers.IntegerField(read_only=True)

    class Meta(ProductCardSerializer.Meta):
        fields = ProductCardSerializer.Meta.fields + (
            'description', 'content', 'additional_images', 'sizes', 'ratings',
            'vendor', 'width', 'height', 'weight', 'pieces', 'sku',
        )

    def get_description(self, obj):
        return g(obj, 'product_description', 'product_description')

    def get_content(self, obj):
        return obj.content

    def get_sku(self, obj):
        return g(obj, 'PRDSKU', 'PRDSKU')

    def get_weight(self, obj):
        return g(obj, 'PRDWeight', 'PRDWeight')

    def get_additional_images(self, obj):
        request = self.context.get('request')
        images = []
        for field in ('product_image', 'additional_image_1', 'additional_image_2', 'additional_image_3', 'additional_image_4'):
            url = abs_url(request, getattr(obj, field, None))
            if url:
                images.append(url)
        ImageModel = ProductImage
        product_fk = 'PRDIProduct' if hasattr(ImageModel, 'PRDIProduct') else 'PRDIProduct'
        image_field = 'PRDIImage' if hasattr(ImageModel, 'PRDIImage') else 'PRDIImage'
        extras = ImageModel.objects.filter(**{product_fk: obj})
        for img in extras:
            url = abs_url(request, getattr(img, image_field, None))
            if url:
                images.append(url)
        return images

    def get_sizes(self, obj):
        SizeModel = ProductSize
        fk = 'PRDIProduct' if hasattr(SizeModel, 'PRDIProduct') else 'PRDIProduct'
        name = 'name_variation' if hasattr(SizeModel, 'name_variation') else 'name_variation'
        return list(SizeModel.objects.filter(**{fk: obj}).values_list(name, flat=True))

    def get_ratings(self, obj):
        Rating = ProductRating
        fk = 'PRDIProduct' if hasattr(Rating, 'PRDIProduct') else 'PRDIProduct'
        qs = Rating.objects.filter(**{fk: obj, 'active': True})
        out = []
        for r in qs:
            client = getattr(r, 'client_name', None)
            out.append({
                'id': r.id,
                'rate': r.rate,
                'comment': getattr(r, 'client_comment', None),
                'client': (client.display_name if client and client.display_name else (
                    client.user.username if client and client.user else ''
                )),
                'date': getattr(r, 'rating_date', None),
            })
        return out

    def get_vendor(self, obj):
        vendor = g(obj, 'product_vendor')
        if not vendor:
            return None
        return ProfileSerializer(vendor, context=self.context).data


class VendorProductWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = (
            'id', 'product_name', 'product_description', 'content', 'PRDPrice', 'PRDDiscountPrice',
            'product_image', 'additional_image_1', 'additional_image_2', 'additional_image_3',
            'additional_image_4', 'digital_file', 'product_supercategory', 'product_maincategory',
            'product_subcategory', 'product_minicategor', 'available', 'pieces', 'promotional',
            'PRDISactive', 'width', 'height', 'PRDWeight', 'PRDSKU', 'PRDtags',
        )


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.SerializerMethodField()
    product_slug = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = OrderDetails
        fields = ('id', 'product', 'product_name', 'product_slug', 'price', 'quantity', 'size', 'weight', 'image_url', 'line_total')

    def get_product_name(self, obj):
        return obj.product.product_name if obj.product else ''

    def get_product_slug(self, obj):
        return g(obj.product, 'PRDSlug') if obj.product else ''

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.product.product_image if obj.product else None)

    def get_line_total(self, obj):
        try:
            return float(obj.price) * int(obj.quantity or 0)
        except Exception:
            return 0


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'


class OrderSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    payment = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            'id', 'email_client', 'order_date', 'sub_total', 'discount', 'shipping', 'amount',
            'tracking_no', 'weight', 'is_finished', 'status', 'items', 'payment', 'coupon',
        )

    def get_items(self, obj):
        return OrderItemSerializer(OrderDetails.objects.filter(order=obj), many=True, context=self.context).data

    def get_payment(self, obj):
        pay = Payment.objects.filter(order=obj).first()
        return PaymentSerializer(pay).data if pay else None


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = '__all__'


class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ('id', 'name_country', 'country_code')


class VendorOrderSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    client = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = OrderSupplier
        fields = (
            'id', 'client', 'email_client', 'order', 'order_date', 'sub_total', 'discount',
            'shipping', 'amount', 'weight', 'is_finished', 'status', 'items',
        )

    def get_items(self, obj):
        details = OrderDetailsSupplier.objects.filter(order_supplier=obj)
        request = self.context.get('request')
        return [{
            'id': d.id,
            'product_id': d.product_id,
            'product_name': d.product.product_name if d.product else '',
            'image_url': abs_url(request, d.product.product_image) if d.product else None,
            'price': d.price,
            'quantity': d.quantity,
            'size': d.size,
        } for d in details]


class BankAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        exclude = ('vendor_profile',)


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = ('facebook', 'twitter', 'instagram', 'pinterest')


class VendorPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorPayments
        fields = '__all__'
        read_only_fields = ('vendor_profile', 'fee', 'status', 'comment', 'date', 'date_update')


class PostSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    author_name = serializers.SerializerMethodField()
    category_name = serializers.SerializerMethodField()
    category_slug = serializers.SerializerMethodField()
    slug = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = (
            'id', 'title', 'content', 'post_date', 'slug', 'views',
            'image_url', 'author_name', 'category_name', 'category_slug',
        )

    def get_image_url(self, obj):
        return abs_url(self.context.get('request'), getattr(obj, 'post_image', None))

    def get_author_name(self, obj):
        author = getattr(obj, 'author', None)
        if not author:
            return ''
        return author.display_name or (author.user.username if author.user else '')

    def get_category_name(self, obj):
        cat = getattr(obj, 'post_supercategory', None)
        return cat.name if cat else ''

    def get_category_slug(self, obj):
        cat = getattr(obj, 'post_supercategory', None)
        return cat.slug if cat else ''

    def get_slug(self, obj):
        return g(obj, 'post_Slug', 'post_Slug')


class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ('id', 'name', 'email', 'body', 'comment_date', 'active')
        read_only_fields = ('active', 'comment_date')


class PageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PagesList
        fields = ('id', 'name', 'content', 'slug', 'active')


class SiteSettingSerializer(serializers.ModelSerializer):
    site_logo_url = serializers.SerializerMethodField()
    favicon_url = serializers.SerializerMethodField()
    login_image_url = serializers.SerializerMethodField()
    footer_image_url = serializers.SerializerMethodField()

    class Meta:
        model = SiteSetting
        fields = '__all__'

    def get_site_logo_url(self, obj):
        return abs_url(self.context.get('request'), obj.site_logo)

    def get_favicon_url(self, obj):
        return abs_url(self.context.get('request'), obj.favicon)

    def get_login_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.login_image)

    def get_footer_image_url(self, obj):
        return abs_url(self.context.get('request'), obj.footer_image)


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)
    password2 = serializers.CharField(min_length=8, write_only=True)

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('username is exists ! ')
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('email is exists !')
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password2': 'your password not match !'})
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )


class VendorRegisterSerializer(RegisterSerializer):
    phone = serializers.CharField(required=False, allow_blank=True)

    def create(self, validated_data):
        phone = validated_data.pop('phone', '')
        user = super().create(validated_data)
        profile = Profile.objects.get(user=user)
        profile.status = 'vendor'
        profile.mobile_number = phone
        profile.admission = False
        profile.save()
        return user


class MeSerializer(serializers.Serializer):
    def to_representation(self, user):
        profile = Profile.objects.filter(user=user).first()
        data = UserMiniSerializer(user).data
        data['role'] = user_role(user)
        data['profile'] = ProfileSerializer(profile, context=self.context).data if profile else None
        return data


def model_serializer_factory(model_cls):
    return type(
        f'{model_cls.__name__}AdminSerializer',
        (serializers.ModelSerializer,),
        {'Meta': type('Meta', (), {'model': model_cls, 'fields': '__all__'})},
    )
