import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Truck, Thermometer, MapPin, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useWeb3 } from "@/contexts/Web3Context";
import { WalletConnection } from "@/components/WalletConnection";
import { formatTxHash } from "@/utils/blockchain";
import { getFunctionErrorMessage } from "@/lib/function-error";
import { persistShipmentRecord } from "@/lib/supabase-operations";

interface Shipment {
  id: string;
  batchId: string;
  origin: string;
  destination: string;
  temperature: string;
  status: string;
  timestamp: string;
  txHash?: string;
}

const DistributorDashboard = () => {
  const { isConnected, isCorrectNetwork, createShipmentOnChain } = useWeb3();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    batchId: "",
    origin: "",
    destination: "",
    temperature: "",
    transportMethod: "",
    carrier: "",
    dispatchTime: "",
    deliveryTime: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.batchId || !formData.origin || !formData.destination) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!isConnected || !isCorrectNetwork) {
      toast.error("Please connect wallet first");
      return;
    }

    const shipmentId = `SHIP-${Date.now()}`;
    setIsCreating(true);

    try {
      const offChainData = {
        batch_id: formData.batchId,
        origin: formData.origin,
        destination: formData.destination,
        temperature: formData.temperature || "-20",
        status: "In Transit"
      };

      // Simulate blockchain transaction
      toast.info("Recording shipment on blockchain...");
      const { txHash, dataHash } = await createShipmentOnChain(offChainData);
      toast.success("Blockchain transaction confirmed!");

      // Store in database
      const { data: persistedData } = await persistShipmentRecord({
        ...offChainData,
        shipment_id: shipmentId,
        blockchain_tx_hash: txHash,
        blockchain_data_hash: dataHash
      });

      if (!persistedData) throw new Error("Failed to persist shipment record");

      const newShipment: Shipment = {
        id: shipmentId,
        batchId: formData.batchId,
        origin: formData.origin,
        destination: formData.destination,
        temperature: formData.temperature || "-20",
        status: "In Transit",
        timestamp: new Date().toISOString(),
        txHash,
      };

      setShipments([...shipments, newShipment]);

      toast.success(
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            Shipment recorded on blockchain!
          </span>
          <span className="text-xs opacity-70">TX: {formatTxHash(txHash)}</span>
        </div>
      );

      // Reset form
      setFormData({
        batchId: "",
        origin: "",
        destination: "",
        temperature: "",
        transportMethod: "",
        carrier: "",
        dispatchTime: "",
        deliveryTime: "",
      });
    } catch (error: unknown) {
      console.error("Error creating shipment:", error);
      toast.error(await getFunctionErrorMessage(error, "Failed to create shipment"));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <DashboardLayout title="Distributor Dashboard" role="distributor">
      <Tabs defaultValue="create" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
          <TabsTrigger value="create">Create Shipment</TabsTrigger>
          <TabsTrigger value="shipments">Track Shipments</TabsTrigger>
        </TabsList>

        <TabsContent value="create">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Blockchain Connection</CardTitle>
              <CardDescription>Connect to record shipments on the blockchain</CardDescription>
            </CardHeader>
            <CardContent>
              <WalletConnection />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>New Shipment</CardTitle>
              <CardDescription>
                Create a new vaccine shipment record
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateShipment} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="batchId">Batch ID *</Label>
                  <Input
                    id="batchId"
                    name="batchId"
                    value={formData.batchId}
                    onChange={handleInputChange}
                    placeholder="VXL-1234567890-ABC (from manufacturer QR)"
                    required
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="origin">Origin *</Label>
                    <Input
                      id="origin"
                      name="origin"
                      value={formData.origin}
                      onChange={handleInputChange}
                      placeholder="Manufacturing Facility"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="destination">Destination *</Label>
                    <Input
                      id="destination"
                      name="destination"
                      value={formData.destination}
                      onChange={handleInputChange}
                      placeholder="Regional Hospital"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="temperature">Temperature (°C)</Label>
                    <Input
                      id="temperature"
                      name="temperature"
                      value={formData.temperature}
                      onChange={handleInputChange}
                      placeholder="-20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="transportMethod">Transport Method</Label>
                    <Input
                      id="transportMethod"
                      name="transportMethod"
                      value={formData.transportMethod}
                      onChange={handleInputChange}
                      placeholder="Refrigerated Truck"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="carrier">Carrier</Label>
                  <Input
                    id="carrier"
                    name="carrier"
                    value={formData.carrier}
                    onChange={handleInputChange}
                    placeholder="ColdChain Logistics"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="dispatchTime">Dispatch Time</Label>
                    <Input
                      id="dispatchTime"
                      name="dispatchTime"
                      type="datetime-local"
                      value={formData.dispatchTime}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deliveryTime">Expected Delivery</Label>
                    <Input
                      id="deliveryTime"
                      name="deliveryTime"
                      type="datetime-local"
                      value={formData.deliveryTime}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={!isConnected || !isCorrectNetwork || isCreating}
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Recording on Blockchain...
                    </>
                  ) : (
                    <>
                      <Truck className="mr-2 h-4 w-4" />
                      Create Shipment
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shipments">
          <Card>
            <CardHeader>
              <CardTitle>Active Shipments</CardTitle>
              <CardDescription>
                Monitor all vaccine shipments
              </CardDescription>
            </CardHeader>
            <CardContent>
              {shipments.length === 0 ? (
                <div className="py-12 text-center">
                  <Truck className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">No shipments created yet</p>
                  <p className="text-sm text-muted-foreground">Create your first shipment to see it here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {shipments.map((shipment) => (
                    <div
                      key={shipment.id}
                      className="rounded-lg border p-4 bg-gradient-to-r from-blue-50/50 to-transparent"
                    >
                      <div className="mb-3 flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">Shipment {shipment.id}</h3>
                          <p className="text-sm text-muted-foreground">
                            Batch: {shipment.batchId}
                          </p>
                          {shipment.txHash && (
                            <p className="text-xs text-green-600 mt-1">
                              ✓ Blockchain TX: {formatTxHash(shipment.txHash)}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                          <Truck className="h-3 w-3" />
                          {shipment.status}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center text-sm">
                          <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span>{shipment.origin} → {shipment.destination}</span>
                        </div>
                        {shipment.temperature && (
                          <div className="flex items-center text-sm">
                            <Thermometer className="mr-2 h-4 w-4 text-muted-foreground" />
                            <span>Temperature: {shipment.temperature}°C</span>
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Created: {new Date(shipment.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

export default DistributorDashboard;
