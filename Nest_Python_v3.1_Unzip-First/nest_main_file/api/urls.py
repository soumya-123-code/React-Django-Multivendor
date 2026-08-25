from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView
from . import views as v

router = DefaultRouter()
router.register(r'admin/users', v.UserAdminViewSet, basename='admin-users')
router.register(r'admin/profiles', v.ProfileAdminViewSet, basename='admin-profiles')
router.register(r'admin/products', v.ProductAdminViewSet, basename='admin-products')
router.register(r'admin/orders', v.OrderAdminViewSet, basename='admin-orders')
router.register(r'admin/vendor-orders', v.OrderSupplierAdminViewSet, basename='admin-vendor-orders')
router.register(r'admin/coupons', v.CouponAdminViewSet, basename='admin-coupons')
router.register(r'admin/payments', v.PaymentAdminViewSet, basename='admin-payments')
router.register(r'admin/countries', v.CountryAdminViewSet, basename='admin-countries')
router.register(r'admin/super-categories', v.SuperCategoryAdminViewSet, basename='admin-super-categories')
router.register(r'admin/main-categories', v.MainCategoryAdminViewSet, basename='admin-main-categories')
router.register(r'admin/sub-categories', v.SubCategoryAdminViewSet, basename='admin-sub-categories')
router.register(r'admin/mini-categories', v.MiniCategoryAdminViewSet, basename='admin-mini-categories')
router.register(r'admin/posts', v.PostAdminViewSet, basename='admin-posts')
router.register(r'admin/comments', v.CommentAdminViewSet, basename='admin-comments')
router.register(r'admin/pages', v.PageAdminViewSet, basename='admin-pages')
router.register(r'admin/messages', v.MessageAdminViewSet, basename='admin-messages')
router.register(r'admin/newsletters', v.NewsletterAdminViewSet, basename='admin-newsletters')
router.register(r'admin/site-settings', v.SiteSettingAdminViewSet, basename='admin-site-settings')
router.register(r'admin/social-settings', v.SocialAdminViewSet, basename='admin-social-settings')
router.register(r'admin/contact-info', v.ContactInfoAdminViewSet, basename='admin-contact-info')
router.register(r'admin/support', v.SupportAdminViewSet, basename='admin-support')
router.register(r'admin/themes', v.ThemeAdminViewSet, basename='admin-themes')
router.register(r'admin/carousels', v.CarouselAdminViewSet, basename='admin-carousels')
router.register(r'admin/home-ads-sidebar', v.HomeAdSidebarAdminViewSet, basename='admin-home-ads-sidebar')
router.register(r'admin/home-ads-middle', v.HomeAdMiddlebarAdminViewSet, basename='admin-home-ads-middle')
router.register(r'admin/home-ads-supplier', v.HomeAdSupplierAdminViewSet, basename='admin-home-ads-supplier')
router.register(r'admin/home-ads-daily', v.HomeAdDailyAdminViewSet, basename='admin-home-ads-daily')
router.register(r'admin/home-ads-deal', v.HomeAdDealTimeAdminViewSet, basename='admin-home-ads-deal')
router.register(r'admin/vendor-ads', v.VendorAdAdminViewSet, basename='admin-vendor-ads')
router.register(r'admin/shop-ads', v.ShopAdAdminViewSet, basename='admin-shop-ads')
router.register(r'admin/hot-deals', v.HotDealAdminViewSet, basename='admin-hot-deals')
router.register(r'admin/head-ads', v.HeadTextAdminViewSet, basename='admin-head-ads')
router.register(r'admin/vendor-payments', v.VendorPaymentAdminViewSet, basename='admin-vendor-payments')
router.register(r'admin/ratings', v.ProductRatingAdminViewSet, basename='admin-ratings')
router.register(r'admin/bank-accounts', v.BankAccountAdminViewSet, basename='admin-bank-accounts')
router.register(r'admin/vendor-social', v.SocialLinkAdminViewSet, basename='admin-vendor-social')
router.register(r'admin/groups', v.GroupAdminViewSet, basename='admin-groups')
router.register(r'admin/currencies', v.CurrencyAdminViewSet, basename='admin-currencies')

urlpatterns = [
    path('bootstrap/', v.bootstrap),
    path('currency/', v.set_currency),
    path('home/', v.home_data),
    path('products/', v.product_list),
    path('products/<slug:slug>/', v.product_detail),
    path('products-rate/', v.product_rate),
    path('categories/', v.category_list),
    path('vendors/', v.vendor_list),
    path('vendors/<slug:slug>/', v.vendor_detail),
    path('cart/', v.cart_view),
    path('cart/coupon/', v.cart_coupon),
    path('cart/remove/<int:item_id>/', v.cart_remove),
    path('cart/update/', v.cart_update),
    path('checkout/billing/', v.checkout_billing),
    path('checkout/cash/', v.checkout_cash),
    path('checkout/balance/', v.checkout_balance),
    path('checkout/stripe/', v.checkout_stripe),
    path('checkout/razorpay/', v.checkout_razorpay),
    path('checkout/paypal/', v.checkout_paypal),
    path('checkout/paymob/', v.checkout_paymob),
    path('checkout/fatoorah/', v.checkout_fatoorah),
    path('auth/register/', v.register_customer),
    path('auth/login/', v.login_view),
    path('auth/refresh/', TokenRefreshView.as_view()),
    path('auth/me/', v.me_view),
    path('auth/password/', v.change_password),
    path('auth/password-reset/', v.password_reset),
    path('auth/password-reset-confirm/<uidb64>/<token>/', v.password_reset_confirm),
    path('captcha/', v.captcha_new),
    path('schema/', SpectacularAPIView.as_view(), name='schema'),
    path('docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    path('admin/schema/<slug:slug>/', v.admin_schema),
    path('admin/groups/permissions/', v.group_permissions_list),
    path('account/orders/<int:order_id>/cancel/', v.cancel_order),
    path('account/orders/', v.my_orders),
    path('account/orders/<int:order_id>/', v.my_order_detail),
    path('account/tracking/', v.order_tracking),
    path('account/downloads/', v.downloads),
    path('blog/', v.blog_list),
    path('blog/<slug:slug>/', v.blog_detail),
    path('pages/<slug:slug>/', v.page_detail),
    path('contact/', v.contact_submit),
    path('newsletter/', v.newsletter_subscribe),
    path('vendor/register/', v.vendor_register),
    path('vendor/login/', v.vendor_login),
    path('vendor/me/', v.vendor_me),
    path('vendor/dashboard/', v.vendor_dashboard),
    path('vendor/products/', v.vendor_products),
    path('vendor/products/<int:pk>/', v.vendor_product_detail),
    path('vendor/orders/', v.vendor_orders),
    path('vendor/orders/<int:pk>/', v.vendor_order_detail),
    path('vendor/reviews/', v.vendor_reviews),
    path('vendor/bank/', v.vendor_bank),
    path('vendor/social/', v.vendor_social),
    path('vendor/payments/', v.vendor_payments),
    path('vendor/categories/', v.vendor_categories_ajax),
    path('admin/dashboard/', v.admin_dashboard),
    path('', include(router.urls)),
]
