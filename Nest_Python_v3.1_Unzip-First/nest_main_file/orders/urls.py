from django.urls import path
from . import views

app_name = 'orders'
urlpatterns = [
    path('create_checkout_session/', views.create_checkout_session, name='create_checkout_session'),
    path('orders/webhook/', views.my_webhook_view, name='my-webhook'),
    path('verify-payment/', views.verify_payment_razorpay, name='verify-payment'),
    path('verify-payment-paypal/', views.verify_payment_paypal, name='verify-payment-paypal'),
    path('checkout-paymob/<int:id>', views.checkout_payment_paymob, name='checkout-paymob'),
    path('api/callbacks/', views.my_webhook_view_paymob, name='webhook-view-paymob'),
    path('checkout-fatoorah/<int:id>', views.send_payment_fatoorah, name='checkout-fatoorah'),
    path('api/callbacks-myfatoorah/', views.callback_url_fatoorah, name='callbacks-myfatoorah'),
]
