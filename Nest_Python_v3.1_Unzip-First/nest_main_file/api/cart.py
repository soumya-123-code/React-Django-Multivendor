from decimal import Decimal
from django.utils import timezone
from products.models import Product
from orders.models import Order, OrderDetails, OrderSupplier, OrderDetailsSupplier, Coupon


def to_float(value, default=0):
    try:
        return float(value or 0)
    except (TypeError, ValueError):
        return default


def get_open_order(request):
    if request.user.is_authenticated:
        return Order.objects.filter(user=request.user, is_finished=False).first()
    cart_id = request.headers.get('X-Cart-Id') or request.session.get('cart_id')
    if cart_id:
        return Order.objects.filter(id=cart_id, is_finished=False).first()
    return None


def recalc_order(order):
    details = OrderDetails.objects.filter(order=order)
    subtotal = 0
    weight = 0
    for item in details:
        subtotal += to_float(item.price) * int(item.quantity or 0)
        weight += to_float(item.weight) * int(item.quantity or 0)
    discount = 0
    if order.coupon_id:
        discount = subtotal * to_float(order.coupon.discount) / 100.0
    shipping = to_float(order.shipping)
    order.sub_total = str(round(subtotal, 2))
    order.discount = str(round(discount, 2))
    order.weight = Decimal(str(round(weight, 3)))
    order.amount = str(round(max(subtotal - discount + shipping, 0), 2)) or '0'
    order.save()
    for supplier_order in OrderSupplier.objects.filter(order=order, is_finished=False):
        s_details = OrderDetailsSupplier.objects.filter(order_supplier=supplier_order)
        s_total = 0
        s_weight = 0
        for item in s_details:
            s_total += to_float(item.price) * int(item.quantity or 0)
            s_weight += to_float(item.weight) * int(item.quantity or 0)
        supplier_order.amount = str(round(s_total, 2))
        supplier_order.weight = Decimal(str(round(s_weight, 3)))
        supplier_order.save()
    return order


def add_to_cart(request, product_id, quantity=1, size=None):
    product = Product.objects.get(id=product_id)
    quantity = int(quantity or 1)
    available = int(product.available or 0)
    if available <= 0:
        return None, 'This product is out of stock !'
    if quantity <= 0:
        quantity = 1
    if quantity > available:
        quantity = available

    order = get_open_order(request)
    vendor = product.product_vendor
    vendor_user = vendor.user if vendor and vendor.user_id else None
    price = to_float(product.PRDPrice)
    weight = to_float(product.PRDWeight)

    if not order:
        order = Order(amount='0', is_finished=False)
        if request.user.is_authenticated:
            order.user = request.user
            order.email_client = request.user.email
        order.save()
        request.session['cart_id'] = order.id

    existing = OrderDetails.objects.filter(order=order, product=product).first()
    supplier_existing = OrderDetailsSupplier.objects.filter(order=order, product=product).first()
    if existing and supplier_existing:
        if existing.quantity >= available:
            return order, 'You can not add more from this product, available only : {}'.format(existing.quantity)
        new_qty = min(existing.quantity + quantity, available)
        existing.quantity = new_qty
        existing.size = size or existing.size
        existing.save()
        supplier_existing.quantity = new_qty
        supplier_existing.size = size or supplier_existing.size
        supplier_existing.save()
    else:
        detail = OrderDetails.objects.create(
            supplier=vendor_user, product=product, order=order,
            price=price, quantity=quantity, size=size, weight=weight,
        )
        supplier_order = OrderSupplier.objects.filter(order=order, is_finished=False, vendor=vendor).first()
        if not supplier_order:
            supplier_order = OrderSupplier(amount='0', is_finished=False, vendor=vendor, order=order)
            if request.user.is_authenticated:
                supplier_order.user = request.user
                supplier_order.email_client = request.user.email
            supplier_order.save()
        OrderDetailsSupplier.objects.create(
            supplier=vendor_user, product=product, order=order, order_supplier=supplier_order,
            order_details=detail, price=price, quantity=quantity, size=size, weight=weight,
        )
    recalc_order(order)
    return order, 'product has been added to cart !'


def remove_item(request, detail_id):
    order = get_open_order(request)
    if not order:
        return False, 'product You can not delete it !'
    item = OrderDetails.objects.filter(id=detail_id, order=order).first()
    if not item:
        return False, 'product You can not delete it !'
    supplier_item = OrderDetailsSupplier.objects.filter(order_details=item).first()
    supplier_order = supplier_item.order_supplier if supplier_item else None
    if supplier_item:
        supplier_item.delete()
    item.delete()
    if not OrderDetails.objects.filter(order=order).exists():
        OrderSupplier.objects.filter(order=order, is_finished=False).delete()
        order.delete()
        request.session.pop('cart_id', None)
        return True, 'Order has been deleted '
    if supplier_order and not OrderDetailsSupplier.objects.filter(order_supplier=supplier_order).exists():
        supplier_order.delete()
    recalc_order(order)
    return True, 'product has been deleted '


def apply_coupon(order, code):
    now = timezone.now()
    coupon = Coupon.objects.filter(code=code, active=True, valid_form__lte=now, valid_to__gte=now).first()
    if not coupon:
        coupon = Coupon.objects.filter(code=code, active=True).first()
    if not coupon:
        return False, 'The discount code is not available or has expired '
    order.coupon = coupon
    recalc_order(order)
    return True, 'Discount code has been added successfully '


def attach_user_to_guest_cart(request, user):
    cart_id = request.headers.get('X-Cart-Id') or request.session.get('cart_id')
    if not cart_id:
        return
    guest = Order.objects.filter(id=cart_id, is_finished=False, user__isnull=True).first()
    if not guest:
        return
    existing = Order.objects.filter(user=user, is_finished=False).first()
    if existing and existing.id != guest.id:
        return
    guest.user = user
    guest.email_client = user.email
    guest.save()
    OrderSupplier.objects.filter(order=guest).update(user=user, email_client=user.email)
    request.session['cart_id'] = guest.id


# Names used by views.py
get_open_order = get_open_order
recalc_order = recalc_order
add_to_cart = add_to_cart
remove_item = remove_item
apply_coupon = apply_coupon
attach_user_to_guest_cart = attach_user_to_guest_cart
