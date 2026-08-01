import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QRCodeSVG } from "qrcode.react";
import { Download, Plus, Package, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useWeb3 } from "@/contexts/Web3Context";
import { WalletConnection } from "@/components/WalletConnection";
import { formatTxHash } from "@/utils/blockchain";
import { getFunctionErrorMessage } from "@/lib/function-error";
import { persistBatchRecord } from "@/lib/supabase-operations";

interface Batch {
  id: string;
  batchNumber: string;
  vaccineName: string;
  quantity: number;
  manufactureDate: string;
  expiryDate: string;
  status: string;
  txHash?: string;
}

const ManufacturerDashboard = () => {
  const { isConnected, isCorrectNetwork, createBatchOnChain } = useWeb3();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [currentQR, setCurrentQR] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    batchNumber: "",
    vaccineName: "",
    manufacturer: "",
    quantity: "",
    manufactureDate: "",
    expiryDate: "",
    productionSite: "",
  });
  const [certificateFile, setCertificateFile] = useState<File | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const generateBatchId = () => {
    return `VXL-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.batchNumber || !formData.vaccineName || !formData.quantity) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!isConnected || !isCorrectNetwork) {
      toast.error("Please connect wallet first");
      return;
    }

    const batchId = generateBatchId();
    setIsCreating(true);
    
    try {
      let certificateUrl = null;

      // Upload certificate file if provided
      if (certificateFile) {
        const fileExt = certificateFile.name.split('.').pop();
        const fileName = `${batchId}-certificate.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('quality-certificates')
          .upload(filePath, certificateFile);

        if (uploadError) {
          console.error("Upload error:", uploadError);
        } else {
          const { data: urlData } = supabase.storage
            .from('quality-certificates')
            .getPublicUrl(filePath);
          certificateUrl = urlData.publicUrl;
        }
      }

      const offChainData = {
        batch_number: formData.batchNumber,
        vaccine_name: formData.vaccineName,
        manufacturer: formData.manufacturer || "PharmaCorp Inc.",
        quantity: parseInt(formData.quantity),
        manufacturing_date: formData.manufactureDate || new Date().toISOString().split('T')[0],
        expiry_date: formData.expiryDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        quality_certificate_url: certificateUrl
      };

      // Simulate blockchain transaction
      toast.info("Recording on blockchain...");
      const { txHash, dataHash } = await createBatchOnChain(offChainData);
      toast.success("Blockchain transaction confirmed!");

      // Store in database
      const { data: persistedData } = await persistBatchRecord({
        ...offChainData,
        batch_id: batchId,
        blockchain_tx_hash: txHash,
        blockchain_data_hash: dataHash
      });

      if (!persistedData) throw new Error("Failed to persist batch record");

      const newBatch: Batch = {
        id: batchId,
        batchNumber: formData.batchNumber,
        vaccineName: formData.vaccineName,
        quantity: parseInt(formData.quantity),
        manufactureDate: formData.manufactureDate,
        expiryDate: formData.expiryDate,
        status: "Created",
        txHash,
      };

      setBatches([...batches, newBatch]);
      setCurrentQR(batchId);

      toast.success(
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            Batch created on blockchain!
          </span>
          <span className="text-xs opacity-70">TX: {formatTxHash(txHash)}</span>
        </div>
      );

      // Reset form
      setFormData({
        batchNumber: "",
        vaccineName: "",
        manufacturer: "",
        quantity: "",
        manufactureDate: "",
        expiryDate: "",
        productionSite: "",
      });
      setCertificateFile(null);
    } catch (error: unknown) {
      console.error("Error creating batch:", error);
      toast.error(await getFunctionErrorMessage(error, "Failed to create batch"));
    } finally {
      setIsCreating(false);
    }
  };

  const downloadQR = () => {
    const svg = document.querySelector("#qr-code-svg");
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      
      canvas.width = 256;
      canvas.height = 256;
      
      img.onload = () => {
        ctx?.drawImage(img, 0, 0);
        const url = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.download = `vaxledger-qr-${currentQR}.png`;
        link.href = url;
        link.click();
        toast.success("QR code downloaded!");
      };
      
      img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    }
  };

  return (
    <DashboardLayout title="Manufacturer Dashboard" role="manufacturer">
      <Tabs defaultValue="create" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
          <TabsTrigger value="create">Create Batch</TabsTrigger>
          <TabsTrigger value="batches">My Batches</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="space-y-6">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Blockchain Connection</CardTitle>
              <CardDescription>Connect to record batches on the blockchain</CardDescription>
            </CardHeader>
            <CardContent>
              <WalletConnection />
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>New Vaccine Batch</CardTitle>
                <CardDescription>
                  Create a new batch and generate QR code
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateBatch} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="batchNumber">Batch Number *</Label>
                    <Input
                      id="batchNumber"
                      name="batchNumber"
                      value={formData.batchNumber}
                      onChange={handleInputChange}
                      placeholder="BATCH-2024-001"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vaccineName">Vaccine Name *</Label>
                    <Input
                      id="vaccineName"
                      name="vaccineName"
                      value={formData.vaccineName}
                      onChange={handleInputChange}
                      placeholder="COVID-19 mRNA Vaccine"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="manufacturer">Manufacturer</Label>
                    <Input
                      id="manufacturer"
                      name="manufacturer"
                      value={formData.manufacturer}
                      onChange={handleInputChange}
                      placeholder="PharmaCorp Inc."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity (doses) *</Label>
                    <Input
                      id="quantity"
                      name="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      placeholder="10000"
                      required
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="manufactureDate">Manufacture Date</Label>
                      <Input
                        id="manufactureDate"
                        name="manufactureDate"
                        type="date"
                        value={formData.manufactureDate}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="expiryDate">Expiry Date</Label>
                      <Input
                        id="expiryDate"
                        name="expiryDate"
                        type="date"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="productionSite">Production Site</Label>
                    <Input
                      id="productionSite"
                      name="productionSite"
                      value={formData.productionSite}
                      onChange={handleInputChange}
                      placeholder="Facility A, Region 1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="qualityCertificate">Quality Certificate (Optional)</Label>
                    <Input
                      id="qualityCertificate"
                      name="qualityCertificate"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCertificateFile(file);
                        }
                      }}
                    />
                    {certificateFile && (
                      <p className="text-sm text-muted-foreground">
                        Selected: {certificateFile.name}
                      </p>
                    )}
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
                        <Plus className="mr-2 h-4 w-4" />
                        Create Batch & Generate QR
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {currentQR && (
              <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    QR Code Generated
                  </CardTitle>
                  <CardDescription>Batch ID: {currentQR}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                  <div className="rounded-lg border-4 border-green-200 bg-white p-4">
                    <QRCodeSVG id="qr-code-svg" value={currentQR} size={256} level="H" />
                  </div>
                  <p className="text-sm text-center text-muted-foreground">
                    Scan this QR code in the Patient Portal to verify the vaccine
                  </p>
                  <Button onClick={downloadQR} variant="secondary" className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Download QR Code
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="batches">
          <Card>
            <CardHeader>
              <CardTitle>Batch History</CardTitle>
              <CardDescription>
                View all created vaccine batches
              </CardDescription>
            </CardHeader>
            <CardContent>
              {batches.length === 0 ? (
                <div className="py-12 text-center">
                  <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">No batches created yet</p>
                  <p className="text-sm text-muted-foreground">Create your first batch to see it here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {batches.map((batch) => (
                    <div
                      key={batch.id}
                      className="flex items-center justify-between rounded-lg border p-4 bg-gradient-to-r from-green-50/50 to-transparent"
                    >
                      <div>
                        <h3 className="font-semibold">{batch.vaccineName}</h3>
                        <p className="text-sm text-muted-foreground">
                          Batch: {batch.batchNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ID: {batch.id}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {batch.quantity.toLocaleString()} doses
                        </p>
                        {batch.txHash && (
                          <p className="text-xs text-green-600 mt-1">
                            ✓ Blockchain TX: {formatTxHash(batch.txHash)}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {batch.status}
                        </span>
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

export default ManufacturerDashboard;
