import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Package,
  Truck,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Eye,
  MapPin,
  Mail,
  User,
  ShoppingBag,
  TrendingUp,
  PackageCheck,
} from "lucide-react";
import type { Order, Store as StoreType } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const orderStatusConfig: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  pending: { label: "Pending", variant: "outline" },
  paid: { label: "Paid", variant: "default" },
  processing: { label: "Processing", variant: "secondary" },
  shipped: { label: "Shipped", variant: "default" },
  delivered: { label: "Delivered", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  refunded: { label: "Refunded", variant: "destructive" },
};

const fulfillmentStatusConfig: Record<string, { label: string; icon: typeof Package }> = {
  unfulfilled: { label: "Unfulfilled", icon: Clock },
  submitted: { label: "Submitted to Supplier", icon: Package },
  in_production: { label: "In Production", icon: AlertCircle },
  shipped: { label: "Shipped", icon: Truck },
  delivered: { label: "Delivered", icon: CheckCircle },
  failed: { label: "Failed", icon: XCircle },
};

function OrderStats({ orders }: { orders: Order[] }) {
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalProfit = orders.reduce((sum, o) => sum + (o.profit || 0), 0);
  const paidOrders = orders.filter(o => o.orderStatus !== "pending" && o.orderStatus !== "cancelled");
  const unfulfilledOrders = orders.filter(o => o.fulfillmentStatus === "unfulfilled" && o.orderStatus === "paid");

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10">
              <ShoppingBag className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Orders</p>
              <p className="text-xl font-bold" data-testid="text-total-orders">{orders.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-green-500/10">
              <DollarSign className="h-4 w-4 text-green-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Revenue</p>
              <p className="text-xl font-bold" data-testid="text-total-revenue">${totalRevenue.toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-blue-500/10">
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Profit</p>
              <p className="text-xl font-bold" data-testid="text-total-profit">${totalProfit.toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-amber-500/10">
              <PackageCheck className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Needs Fulfillment</p>
              <p className="text-xl font-bold" data-testid="text-unfulfilled">{unfulfilledOrders.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function FulfillDialog({
  order,
  open,
  onClose,
}: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}) {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shippingCarrier, setShippingCarrier] = useState("");
  const { toast } = useToast();

  const fulfillMutation = useMutation({
    mutationFn: async () => {
      if (!order) return;
      const res = await apiRequest("POST", `/api/orders/${order.id}/fulfill`, {
        trackingNumber: trackingNumber || undefined,
        shippingCarrier: shippingCarrier || undefined,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Order marked as shipped!" });
      onClose();
      setTrackingNumber("");
      setShippingCarrier("");
    },
    onError: (error: Error) => {
      toast({ title: "Fulfillment failed", description: error.message, variant: "destructive" });
    },
  });

  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent data-testid="fulfill-dialog">
        <DialogHeader>
          <DialogTitle>Fulfill Order {order.orderNumber}</DialogTitle>
          <DialogDescription>
            Add shipping details and mark this order as shipped
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Shipping Carrier</Label>
            <Select value={shippingCarrier} onValueChange={setShippingCarrier}>
              <SelectTrigger data-testid="select-carrier">
                <SelectValue placeholder="Select carrier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="usps">USPS</SelectItem>
                <SelectItem value="ups">UPS</SelectItem>
                <SelectItem value="fedex">FedEx</SelectItem>
                <SelectItem value="dhl">DHL</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Tracking Number</Label>
            <Input
              placeholder="Enter tracking number"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              data-testid="input-tracking-number"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => fulfillMutation.mutate()}
            disabled={fulfillMutation.isPending}
            data-testid="button-confirm-fulfill"
          >
            {fulfillMutation.isPending ? "Fulfilling..." : "Mark as Shipped"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OrderDetailDialog({
  order,
  open,
  onClose,
}: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!order) return null;
  const shipping = order.shippingAddress as any;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg" data-testid="order-detail-dialog">
        <DialogHeader>
          <DialogTitle>Order {order.orderNumber}</DialogTitle>
          <DialogDescription>
            Created {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "N/A"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Badge variant={orderStatusConfig[order.orderStatus || "pending"]?.variant}>
              {orderStatusConfig[order.orderStatus || "pending"]?.label}
            </Badge>
            <Badge variant="outline">
              {fulfillmentStatusConfig[order.fulfillmentStatus || "unfulfilled"]?.label}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Total</p>
              <p className="font-semibold">${order.totalAmount?.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Cost</p>
              <p className="font-semibold">${order.costAmount?.toFixed(2) || "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Profit</p>
              <p className="font-semibold text-green-600">${order.profit?.toFixed(2) || "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Quantity</p>
              <p className="font-semibold">{order.quantity}</p>
            </div>
          </div>

          {(order.customerName || order.customerEmail) && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Customer</p>
              <div className="text-sm space-y-1">
                {order.customerName && (
                  <p className="flex items-center gap-2">
                    <User className="h-3 w-3 text-muted-foreground" />
                    {order.customerName}
                  </p>
                )}
                {order.customerEmail && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    {order.customerEmail}
                  </p>
                )}
              </div>
            </div>
          )}

          {shipping && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Shipping Address</p>
              <p className="text-sm text-muted-foreground flex items-start gap-2">
                <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
                <span>
                  {shipping.line1}
                  {shipping.line2 && <>, {shipping.line2}</>}
                  <br />
                  {shipping.city}, {shipping.state} {shipping.postalCode}
                  <br />
                  {shipping.country}
                </span>
              </p>
            </div>
          )}

          {order.trackingNumber && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Tracking</p>
              <p className="text-sm">
                {order.shippingCarrier?.toUpperCase()} - {order.trackingNumber}
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Orders() {
  const [storeFilter, setStoreFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [fulfillOrder, setFulfillOrder] = useState<Order | null>(null);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders", { storeId: storeFilter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (storeFilter !== "all") params.set("storeId", storeFilter);
      const res = await fetch(`/api/orders?${params}`);
      return res.json();
    },
  });

  const { data: stores } = useQuery<StoreType[]>({
    queryKey: ["/api/stores"],
  });

  const filteredOrders = orders?.filter((o) => {
    if (statusFilter !== "all" && o.orderStatus !== statusFilter) return false;
    if (search) {
      const lower = search.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(lower) ||
        o.customerEmail?.toLowerCase().includes(lower) ||
        o.customerName?.toLowerCase().includes(lower)
      );
    }
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold" data-testid="text-orders-title">Orders</h1>
        <p className="text-muted-foreground">
          Manage customer orders and track fulfillment
        </p>
      </div>

      {orders && <OrderStats orders={orders} />}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by order number, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-order-search"
          />
        </div>
        <Select value={storeFilter} onValueChange={setStoreFilter}>
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-store-filter">
            <SelectValue placeholder="All Stores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stores</SelectItem>
            {stores?.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-status-filter">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-4 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-10 flex-1" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : filteredOrders && filteredOrders.length > 0 ? (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Fulfillment</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Profit</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => {
                  const statusConf = orderStatusConfig[order.orderStatus || "pending"];
                  const fulfillConf = fulfillmentStatusConfig[order.fulfillmentStatus || "unfulfilled"];
                  const FulfillIcon = fulfillConf?.icon || Package;
                  return (
                    <TableRow key={order.id} data-testid={`order-row-${order.id}`}>
                      <TableCell className="font-medium text-sm" data-testid={`order-number-${order.id}`}>
                        {order.orderNumber}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConf?.variant}>{statusConf?.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <FulfillIcon className="h-3 w-3" />
                          {fulfillConf?.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">
                        {order.customerEmail || order.customerName || "---"}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ${order.totalAmount?.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right text-green-600 font-medium">
                        ${order.profit?.toFixed(2) || "---"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "---"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setViewOrder(order)}
                            data-testid={`button-view-order-${order.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {order.orderStatus === "paid" && order.fulfillmentStatus === "unfulfilled" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setFulfillOrder(order)}
                              data-testid={`button-fulfill-${order.id}`}
                            >
                              <Truck className="h-3 w-3 mr-1" />
                              Fulfill
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1" data-testid="text-no-orders">No orders yet</h3>
            <p className="text-sm text-muted-foreground">
              Orders will appear here after customers make purchases
            </p>
          </CardContent>
        </Card>
      )}

      <FulfillDialog
        order={fulfillOrder}
        open={!!fulfillOrder}
        onClose={() => setFulfillOrder(null)}
      />

      <OrderDetailDialog
        order={viewOrder}
        open={!!viewOrder}
        onClose={() => setViewOrder(null)}
      />
    </div>
  );
}
