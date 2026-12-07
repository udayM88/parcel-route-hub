import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Package, MapPin, Calendar, Truck, Weight, Box, Navigation, Download, FileText, Printer, RefreshCw, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { CURRENT_ENV } from "@/config/environment";
import { supabase } from "@/integrations/supabase/client";
import { getAuthSession } from "@/lib/auth";
import { isCancellable } from "@/hooks/useCancelOrder";
import ParcelPhotoUpload from "@/components/booking/ParcelPhotoUpload";
import BalanceDueCard, { type BookingBalance } from "@/components/booking/BalanceDueCard";
import { openInvoice } from "@/lib/invoice";
import { isProcessingOrder, resolveDisplayStatus, PROCESSING_LABEL, PROCESSING_MESSAGE } from "@/lib/order-status";


interface OrderAddress {
  type: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

interface ShipmentDocument {
  type: string;
  url: string;
}

interface Shipment {
  awbNumber: string;
  thirdPartyAwbNumber?: string;
  shipmentStatus: string;
  dimensions?: {
    width: number;
    height: number;
    length: number;
  };
  physicalWeight?: number;
  volumetricWeight?: number;
  items?: Array<{
    name: string;
    description: string;
  }>;
  documents?: ShipmentDocument[];
}

interface OrderParcel {
  id: string;
  box_index: number;
  weight_kg: number;
  length_cm: number | null;
  width_cm: number | null;
  height_cm: number | null;
  price: number | null;
  awb: string | null;
  label_url: string | null;
  status: string;
  error_message: string | null;
}

interface PaymentBreakdown {
  otherCharges?: Array<{
    name: string;
    chargedAmount: number;
  }>;
}

interface Payment {
  finalAmount: number;
  type: string;
  breakdown?: PaymentBreakdown;
}

interface OrderDetails {
  orderId: string;
  orderDate: string;
  orderStatus: string;
  deliveryPromise: string;
  carrierName?: string;
  carrierId?: string;
  addresses?: OrderAddress[];
  shipments?: Shipment[];
  parcels?: OrderParcel[];
  boxCount?: number;
  payment?: Payment;
  metadata?: {
    razorpay_payment_id?: string;
    razorpay_order_id?: string;
    source?: string;
    baseFare?: number;
    gstAmount?: number;
    gstInvoice?: { company_name: string; gstin: string; billing_address: string };
    totalAmount?: number;
    platformFee?: number;
  };
}

const OrderDetails = () => {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const { toast } = useToast();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const [downloadingLabel, setDownloadingLabel] = useState(false);
  const [downloadingBoxId, setDownloadingBoxId] = useState<string | null>(null);
  const [refundInfo, setRefundInfo] = useState<{
    status: string | null;
    payment_status: string | null;
    payment_id: string | null;
  } | null>(null);
  const [bookingMeta, setBookingMeta] = useState<{
    id: string;
    booking_source: string;
    status: string;
    awb?: string | null;
    payment_status?: string | null;
  } | null>(null);
  const [balance, setBalance] = useState<BookingBalance | null>(null);
  const processing = isProcessingOrder(bookingMeta);


  const fetchBalance = async (bookingId: string) => {
    try {
      const auth = getAuthSession();
      if (!auth) return;
      const { data } = await supabase.functions.invoke('booking-balance', {
        body: { action: 'list' },
        headers: { 'x-prayog-auth': JSON.stringify(auth) },
      });
      const list: BookingBalance[] = (data as any)?.balances || [];
      const forThis = list.filter((b) => b.booking_id === bookingId);
      setBalance(forThis.find((b) => b.status === 'pending') || forThis[0] || null);
    } catch (e) {
      console.error('Failed to load balance', e);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  // Paid-but-unconfirmed orders resolve server-side within seconds/minutes.
  useEffect(() => {
    if (!processing) return;
    const startedAt = Date.now();
    const tick = () => {
      if (Date.now() - startedAt > 5 * 60 * 1000) return;
      fetchOrderDetails(true);
    };
    const id = setInterval(tick, 15000);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', tick);
    };
  }, [processing]);

  const fetchOrderDetails = async (silent = false) => {
    if (!silent) setLoading(true);

    try {
      const auth = getAuthSession();
      if (!auth) {
        toast({ title: "Authentication required", description: "Please sign in", variant: "destructive" });
        navigate('/login');
        return;
      }

      // Try as a local booking UUID first; the edge function falls back to order_id lookup.
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId || '');
      const { data, error } = await supabase.functions.invoke('get-booking-detail', {
        body: isUuid ? { booking_id: orderId } : { order_id: orderId },
        headers: { 'x-prayog-auth': JSON.stringify(auth) },
      });

      if (error || !data?.order) {
        if (!silent) {
          toast({
            title: "Order not found",
            description: "We couldn't find this order. It may belong to a different account.",
            variant: "destructive",
          });
        }
        return;
      }

      const o = data.order;
      setOrder(o);
      const b = o._booking;
      if (b) {
        setBookingMeta({
          id: b.id,
          booking_source: b.booking_source || '',
          status: b.status || '',
          awb: b.awb || b.prayog_awb || b.tracking_id || null,
          payment_status: b.payment_status || null,
        });
        fetchBalance(b.id);

        if (
          b.payment_status === 'refunded' ||
          b.payment_status === 'refund_failed' ||
          b.payment_status === 'cop_pending' ||
          b.status === 'FAILED'
        ) {
          setRefundInfo({
            status: b.status,
            payment_status: b.payment_status,
            payment_id: o.metadata?.razorpay_payment_id || null,
          });
        }
      }
    } catch (error: any) {
      console.error("Error fetching order details:", error);
      if (!silent) {
        toast({
          title: "Error",
          description: "Failed to load order details",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }

  };

  const handleDownloadInvoice = () => {
    if (!order) return;
    setDownloadingInvoice(true);
    const pickup = order.addresses?.find(a => a.type === 'PICKUP');
    const delivery = order.addresses?.find(a => a.type === 'DELIVERY');
    const ok = openInvoice({
      orderId: order.orderId,
      orderDate: order.orderDate,
      carrierName: order.carrierName,
      awb: order.shipments?.[0]?.awbNumber,
      paymentId: order.metadata?.razorpay_payment_id,
      pickup, delivery,
      total: order.metadata?.totalAmount || order.payment?.finalAmount || 0,
      gst: order.metadata?.gstAmount,
      company: order.metadata?.gstInvoice,
      boxes: order.boxCount || order.parcels?.length,
      weightKg: order.shipments?.[0]?.physicalWeight,
    });
    setDownloadingInvoice(false);
    toast(ok ? { title: "Invoice ready", description: "Opened in a new tab — save as PDF from the print dialog." }
             : { title: "Popup blocked", description: "Allow popups to download the invoice.", variant: "destructive" });
  };

  const getStatusColor = (status: string) => {
    const statusLower = status?.toLowerCase() || '';
    switch (statusLower) {
      case 'delivered':
        return 'bg-green-500';
      case 'in_transit':
      case 'intransit':
      case 'shipped':
        return 'bg-blue-500';
      case 'pending':
      case 'booked':
      case 'processing':
        return 'bg-yellow-500';
      case 'cancelled':
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">Order not found</h2>
          <Button onClick={() => navigate('/history')}>
            Go to Order History
          </Button>
        </Card>
      </div>
    );
  }

  const pickupAddress = order.addresses?.find(a => a.type === 'PICKUP');
  const deliveryAddress = order.addresses?.find(a => a.type === 'DELIVERY');
  const shipment = order.shipments?.[0];
  const parcels = order.parcels || [];

  // Each parcel is booked separately, so its label is fetched by box id.
  const handleParcelLabel = async (p: OrderParcel) => {
    if (!p.awb) return;
    setDownloadingBoxId(p.id);
    try {
      const auth = getAuthSession();
      const { data, error } = await supabase.functions.invoke('get-booking-label', {
        body: { booking_id: bookingMeta?.id, box_id: p.id },
        headers: { 'x-prayog-auth': JSON.stringify(auth), 'x-environment': CURRENT_ENV },
      });
      if (error) throw error;
      if (data?.success && data?.label_url) {
        window.open(data.label_url, '_blank');
        fetchOrderDetails();
      } else {
        toast({ title: 'Label Unavailable', description: data?.error || 'Could not retrieve label.', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Error', description: e.message || 'Failed', variant: 'destructive' });
    } finally {
      setDownloadingBoxId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-background/95 backdrop-blur-sm border-b border-border p-4 sticky top-0 z-50">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/history')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold">Order Details</h1>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/tracking', { 
              state: { 
                awbNumber: shipment?.awbNumber,
                orderId: order.orderId 
              } 
            })}
          >
            <Navigation className="h-4 w-4 mr-2" />
            Track
          </Button>
        </div>
      </header>

      <div className="p-4 max-w-4xl mx-auto space-y-4">
        {/* Order Summary */}
        <Card className="p-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-semibold text-lg">{shipment?.thirdPartyAwbNumber || shipment?.awbNumber || order.orderId}</h2>
              <p className="text-sm text-muted-foreground">Order ID: {order.orderId}</p>
              {shipment?.thirdPartyAwbNumber && (
                <p className="text-sm text-muted-foreground">AWB: {shipment.awbNumber}</p>
              )}
            </div>
            <Badge className={getStatusColor(resolveDisplayStatus(order.orderStatus, bookingMeta))}>
              {resolveDisplayStatus(order.orderStatus, bookingMeta)}
            </Badge>
          </div>

          {processing && (
            <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3">
              <div className="flex items-center gap-2 mb-1">
                <RefreshCw className="h-4 w-4 text-amber-600 animate-spin" />
                <p className="text-sm font-semibold text-amber-900">{PROCESSING_LABEL}</p>
              </div>
              <p className="text-xs text-amber-900">{PROCESSING_MESSAGE}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2 h-8 text-xs"
                onClick={() => fetchOrderDetails()}
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Check again
              </Button>
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {formatDate(order.orderDate)}
            </span>
            {order.carrierName && (
              <span className="flex items-center gap-1">
                <Truck className="h-4 w-4" />
                {order.carrierName}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Package className="h-4 w-4" />
              {order.deliveryPromise || 'Standard'}
            </span>
          </div>


          {balance && (
            <BalanceDueCard
              balance={balance}
              onPaid={() => { fetchOrderDetails(); if (bookingMeta?.id) fetchBalance(bookingMeta.id); }}
            />
          )}



          {/* Cancellation notice — customers must email support */}
          {bookingMeta && isCancellable(order.orderStatus || bookingMeta.status) && (
            <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 flex gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900">
                <strong>Need to cancel this order?</strong> Orders cannot be cancelled from the
                app once placed. Please email{' '}
                <a href="mailto:support@viasetu.com" className="font-semibold underline">
                  support@viasetu.com
                </a>{' '}
                with your order ID and we'll get back to you within a few hours.
              </p>
            </div>
          )}

        </Card>

        {/* Refund Status Indicator */}
        {refundInfo && (
          <Card className={`p-4 border-l-4 ${
            refundInfo.payment_status === 'refunded'
              ? 'border-l-green-500 bg-green-50 dark:bg-green-950/20'
              : refundInfo.payment_status === 'refund_failed'
                ? 'border-l-red-500 bg-red-50 dark:bg-red-950/20'
                : refundInfo.payment_status === 'cop_pending'
                  ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20'
                  : 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20'
          }`}>
            <div className="flex items-start gap-3">
              {refundInfo.payment_status === 'refunded' ? (
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
              ) : refundInfo.payment_status === 'refund_failed' ? (
                <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  {refundInfo.payment_status === 'refunded' && 'Payment Refunded'}
                  {refundInfo.payment_status === 'refund_failed' && 'Refund Failed'}
                  {refundInfo.payment_status === 'cop_pending' && 'Cash on Pickup — Pending'}
                  {refundInfo.payment_status !== 'refunded' && refundInfo.payment_status !== 'refund_failed' && refundInfo.payment_status !== 'cop_pending' && 'Order Failed'}
                  <Badge variant="outline" className={`text-xs ${
                    refundInfo.payment_status === 'refunded'
                      ? 'border-green-500 text-green-700'
                      : refundInfo.payment_status === 'refund_failed'
                        ? 'border-red-500 text-red-700'
                        : 'border-yellow-500 text-yellow-700'
                  }`}>
                    <RefreshCw className="h-3 w-3 mr-1" />
                    {refundInfo.payment_status === 'refunded'
                      ? 'Refunded'
                      : refundInfo.payment_status === 'refund_failed'
                        ? 'Action Required'
                        : refundInfo.payment_status === 'cop_pending'
                          ? 'COP Pending'
                          : refundInfo.status}
                  </Badge>
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {refundInfo.payment_status === 'refunded' && 'Your payment has been automatically refunded. It may take 5-7 business days to reflect in your account.'}
                  {refundInfo.payment_status === 'refund_failed' && 'The automatic refund could not be processed. Please contact support with your Payment ID for assistance.'}
                  {refundInfo.payment_status === 'cop_pending' && 'Please pay the total amount in cash to the courier executive at the time of pickup. Keep the exact amount ready.'}
                  {refundInfo.payment_status !== 'refunded' && refundInfo.payment_status !== 'refund_failed' && refundInfo.payment_status !== 'cop_pending' && 'This order could not be completed.'}
                </p>
                {refundInfo.payment_id && (
                  <p className="text-xs text-muted-foreground mt-2 font-mono">
                    Payment ID: {refundInfo.payment_id}
                  </p>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Addresses */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Addresses</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Pickup Address</span>
              </div>
              {pickupAddress ? (
                <div className="text-sm">
                  <p className="font-medium">{pickupAddress.name}</p>
                  <p className="text-muted-foreground">{pickupAddress.phone}</p>
                  <p className="text-muted-foreground">
                    {pickupAddress.street}, {pickupAddress.city}
                  </p>
                  <p className="text-muted-foreground">
                    {pickupAddress.state} - {pickupAddress.zip}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not available</p>
              )}
            </div>

            <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-destructive" />
                <span className="text-sm font-medium">Delivery Address</span>
              </div>
              {deliveryAddress ? (
                <div className="text-sm">
                  <p className="font-medium">{deliveryAddress.name}</p>
                  <p className="text-muted-foreground">{deliveryAddress.phone}</p>
                  <p className="text-muted-foreground">
                    {deliveryAddress.street}, {deliveryAddress.city}
                  </p>
                  <p className="text-muted-foreground">
                    {deliveryAddress.state} - {deliveryAddress.zip}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not available</p>
              )}
            </div>
          </div>
        </Card>

        {/* Shipment Details */}
        {shipment && (
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Shipment Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {shipment.dimensions && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Box className="h-4 w-4" />
                    <span className="text-xs">Dimensions</span>
                  </div>
                  <p className="text-sm font-medium">
                    {shipment.dimensions.length} x {shipment.dimensions.width} x {shipment.dimensions.height} cm
                  </p>
                </div>
              )}
              {shipment.physicalWeight !== undefined && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Weight className="h-4 w-4" />
                    <span className="text-xs">Weight</span>
                  </div>
                  <p className="text-sm font-medium">{shipment.physicalWeight} kg</p>
                </div>
              )}
              {shipment.volumetricWeight !== undefined && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Weight className="h-4 w-4" />
                    <span className="text-xs">Volumetric</span>
                  </div>
                  <p className="text-sm font-medium">{shipment.volumetricWeight.toFixed(2)} kg</p>
                </div>
              )}
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Package className="h-4 w-4" />
                  <span className="text-xs">Status</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {shipment.shipmentStatus}
                </Badge>
              </div>
            </div>

            {shipment.items && shipment.items.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm font-medium mb-2">Items</p>
                {shipment.items.map((item, index) => (
                  <div key={index} className="text-sm text-muted-foreground">
                    <span className="font-medium">{item.name}</span>
                    {item.description && <span> - {item.description}</span>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Payment Details */}
        {order.payment && (
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Payment Details</h3>
            <div className="space-y-3">
              {/* Payment breakdown */}
              {order.payment.breakdown?.otherCharges?.map((charge, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{charge.name}</span>
                  <span>₹{Math.round(charge.chargedAmount)}</span>
                </div>
              ))}
              
              {/* Fallback for orders without breakdown - use metadata */}
              {(!order.payment.breakdown?.otherCharges || order.payment.breakdown.otherCharges.length === 0) && order.metadata?.baseFare && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Base Fare</span>
                    <span>₹{Math.round(order.metadata.baseFare)}</span>
                  </div>
                  {order.metadata.gstAmount && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span>₹{Math.round(order.metadata.gstAmount)}</span>
                    </div>
                  )}
                </>
              )}
              
              <div className="border-t pt-3 flex justify-between items-center">
                <div>
                  <p className="text-sm text-muted-foreground">Payment Type</p>
                  <p className="font-medium">{order.payment.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="text-xl font-bold text-primary">₹{Math.round(order.payment.finalAmount || 0)}</p>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Label Printing Instructions + Parcel Photo Upload */}
        <Card className="p-4 space-y-4">
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Printer className="h-5 w-5 text-warning" />
              <h4 className="font-semibold text-sm">Important: Label Printing Instructions</h4>
            </div>
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
              <li>
                <span className="font-medium text-foreground">Download</span> the shipping label using the button below
              </li>
              <li>
                <span className="font-medium text-foreground">Print</span> the label on an A4 or A6 paper
              </li>
              <li>
                <span className="font-medium text-foreground">Attach</span> the printed label securely on your shipment box
              </li>
              <li>
                <span className="font-medium text-foreground">Upload</span> photos of your packed parcel below (required before pickup)
              </li>
            </ol>
          </div>
          <div className="flex items-start gap-3 rounded-lg bg-primary/10 p-3">
            <Package className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Note:</span> The courier will only pick up your shipment if the shipping label is clearly visible and attached to the package.
            </p>
          </div>

          {bookingMeta?.id && (
            <div className="pt-2 border-t">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                Parcel Photos
              </h4>
              <ParcelPhotoUpload bookingId={bookingMeta.id} />
            </div>
          )}
        </Card>

        {/* Parcels — every parcel has its own AWB and shipping label */}
        {parcels.length > 1 && (
          <Card className="p-4 space-y-3">
            <h4 className="font-semibold flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" />
              {parcels.length} Parcels in this order
            </h4>
            <div className="space-y-2">
              {parcels.map((p) => (
                <div key={p.id} className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Parcel {p.box_index}</p>
                      <p className="text-xs text-muted-foreground">
                        {Math.round(p.weight_kg * 1000)} g
                        {p.length_cm ? ` · ${p.length_cm}×${p.width_cm}×${p.height_cm} cm` : ''}
                      </p>
                      <p className="text-xs font-mono break-all">{p.awb || (p.error_message ? 'Not booked' : 'AWB pending')}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!p.awb || downloadingBoxId === p.id}
                      onClick={() => handleParcelLabel(p)}
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      {downloadingBoxId === p.id ? 'Fetching...' : 'Label'}
                    </Button>
                  </div>
                  {p.error_message && (
                    <p className="text-xs text-destructive">{p.error_message}</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Download Actions */}
        <div className="flex flex-col gap-3">
          {/* Download Label */}
          {parcels.length <= 1 && (() => {
            const labelDoc = shipment?.documents?.find(doc => doc.type === 'label');
            const canFetchFresh = bookingMeta?.booking_source === 'delhivery_direct'
              || bookingMeta?.booking_source === 'urbanebolt_direct'
              || bookingMeta?.booking_source === 'xpressbees_direct'
              || bookingMeta?.booking_source === 'shadowfax_direct'
              || bookingMeta?.booking_source === 'shree_maruti_direct';
            if (!labelDoc?.url && !canFetchFresh) return null;

            const handleLabel = async () => {
              if (!canFetchFresh && labelDoc?.url) {
                window.open(labelDoc.url, '_blank');
                return;
              }

              setDownloadingLabel(true);
              try {
                const auth = getAuthSession();
                const { data, error } = await supabase.functions.invoke('get-booking-label', {
                  body: { booking_id: bookingMeta?.id },
                  headers: { 'x-prayog-auth': JSON.stringify(auth), 'x-environment': CURRENT_ENV },
                });
                if (error) throw error;
                if (data?.success && data?.label_url) {
                  window.open(data.label_url, '_blank');
                  fetchOrderDetails();
                } else {
                  toast({
                    title: 'Label Unavailable',
                    description: data?.error || 'Could not retrieve label.',
                    variant: 'destructive',
                  });
                }
              } catch (e: any) {
                toast({ title: 'Error', description: e.message || 'Failed', variant: 'destructive' });
              } finally {
                setDownloadingLabel(false);
              }
            };

            return (
              <Button variant="default" className="w-full" onClick={handleLabel} disabled={downloadingLabel}>
                <FileText className="h-4 w-4 mr-2" />
                {downloadingLabel ? 'Fetching label...' : 'Download Shipping Label'}
              </Button>
            );
          })()}

          {/* Download Invoice */}
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={handleDownloadInvoice}
            disabled={downloadingInvoice}
          >
            <Download className="h-4 w-4 mr-2" />
            {downloadingInvoice ? "Downloading..." : "Download Invoice"}
          </Button>
        </div>
      </div>

    </div>
  );
};

export default OrderDetails;
