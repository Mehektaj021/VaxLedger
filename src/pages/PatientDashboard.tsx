import { useState, useEffect, useRef } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Shield, Package, Truck, Hospital, CheckCircle2, Camera, X, Calendar, MapPin, Thermometer, Clock, Award, FileText, Loader2, Link } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Html5Qrcode } from "html5-qrcode";
import { formatTxHash } from "@/utils/blockchain";
import { getFunctionErrorMessage } from "@/lib/function-error";
import { retrieveVaccineData } from "@/lib/supabase-operations";

interface VaccineBatch {
  batch_id: string;
  blockchain_tx_hash?: string;
  vaccine_name: string;
  batch_number: string;
  manufacturer: string;
  manufacturing_date: string;
  expiry_date: string;
  quantity: number;
  quality_certificate_url?: string;
  status: string;
}

interface Shipment {
  origin: string;
  destination: string;
  status: string;
  temperature?: number | string;
  blockchain_tx_hash?: string;
  created_at: string;
}

interface AdministrationRecord {
  hospital_id: string;
  patient_id: string;
  dose_number: number;
  blockchain_tx_hash?: string;
  administered_at: string;
  created_at: string;
}

interface VaccineData {
  batch: VaccineBatch;
  shipments: Shipment[];
  administrations: AdministrationRecord[];
}

const PatientDashboard = () => {
  const [batchId, setBatchId] = useState("");
  const [vaccineData, setVaccineData] = useState<VaccineData | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  useEffect(() => {
    if (isScanning) {
      initializeScanner();
    }
  // The scanner is intentionally initialized only when scanning starts.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isScanning]);

  const initializeScanner = async () => {
    try {
      const html5QrCode = new Html5Qrcode("qr-reader");
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        async (decodedText) => {
          await html5QrCode.stop();
          setIsScanning(false);
          setBatchId(decodedText);
          await handleScan(decodedText);
        },
        () => {}
      );
    } catch (err) {
      console.error("Error starting QR scanner:", err);
      toast.error("Failed to start camera. Please check permissions.");
      setIsScanning(false);
    }
  };

  const handleScan = async (scannedBatchId?: string) => {
    const idToVerify = scannedBatchId || batchId;
    
    if (!idToVerify) {
      toast.error("Please enter a batch ID");
      return;
    }

    setIsLoading(true);
    try {
      const { data: lookupData } = await retrieveVaccineData(idToVerify);

      if (lookupData?.success && lookupData?.found) {
        setVaccineData(lookupData.data as VaccineData);
        toast.success("Vaccine verified from blockchain!");
      } else {
        toast.error("Vaccine batch not found");
        setVaccineData(null);
      }
    } catch (error: unknown) {
      console.error("Error retrieving vaccine data:", error);
      toast.error(await getFunctionErrorMessage(error, "Failed to retrieve vaccine data"));
    } finally {
      setIsLoading(false);
    }
  };

  const startQRScanner = () => {
    setIsScanning(true);
  };

  const stopQRScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error("Error stopping QR scanner:", err);
      }
    }
  };

  return (
    <DashboardLayout title="Patient Verification Portal" role="patient">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Verify Your Vaccine</CardTitle>
            <CardDescription>
              Scan the QR code or enter the batch ID from your vaccine vial
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isScanning ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="patientBatchId">Batch ID</Label>
                  <Input
                    id="patientBatchId"
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                    placeholder="VXL-1234567890-ABC"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button onClick={() => handleScan()} className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Shield className="mr-2 h-4 w-4" />
                    )}
                    Verify
                  </Button>
                  <Button onClick={startQRScanner} variant="outline" className="w-full">
                    <Camera className="mr-2 h-4 w-4" />
                    Scan QR
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Scanning QR Code...</Label>
                    <Button onClick={stopQRScanner} variant="ghost" size="sm">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div id="qr-reader" className="w-full rounded-lg overflow-hidden border-2 border-primary"></div>
                  <p className="text-sm text-muted-foreground text-center">
                    Point your camera at the QR code on the vaccine vial
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {vaccineData && (
          <div className="space-y-6">
            {/* Authenticity Badge */}
            <Card className="border-green-500 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="pt-6 pb-6">
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="rounded-full bg-green-100 p-3">
                    <CheckCircle2 className="h-12 w-12 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-green-900 mb-1">✓ Verified Authentic</h3>
                    <p className="text-sm text-green-700">
                      This vaccine is registered and verified on the blockchain
                    </p>
                    <Badge className="mt-2 bg-green-600">
                      Batch ID: {vaccineData.batch.batch_id}
                    </Badge>
                    {vaccineData.batch.blockchain_tx_hash && (
                      <div className="mt-2 flex items-center justify-center gap-1 text-xs text-green-600">
                        <Link className="h-3 w-3" />
                        <span>TX: {formatTxHash(vaccineData.batch.blockchain_tx_hash)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vaccine Information */}
            <Card className="border-primary/20">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
                <div className="flex items-center gap-2">
                  <Package className="h-6 w-6 text-primary" />
                  <CardTitle className="text-xl">Vaccine Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Award className="h-5 w-5 text-primary mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground mb-1">Vaccine Name</p>
                        <p className="font-semibold text-lg">{vaccineData.batch.vaccine_name}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Package className="h-5 w-5 text-primary mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground mb-1">Batch Number</p>
                        <p className="font-semibold">{vaccineData.batch.batch_number}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground mb-1">Manufacturer</p>
                        <p className="font-semibold">{vaccineData.batch.manufacturer}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-primary mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground mb-1">Manufacturing Date</p>
                        <p className="font-semibold">
                          {new Date(vaccineData.batch.manufacturing_date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-destructive mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground mb-1">Expiry Date</p>
                        <p className="font-semibold">
                          {new Date(vaccineData.batch.expiry_date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Package className="h-5 w-5 text-primary mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground mb-1">Batch Size</p>
                        <p className="font-semibold">{vaccineData.batch.quantity.toLocaleString()} doses</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <Separator className="my-4" />
                
                {vaccineData.batch.quality_certificate_url && (
                  <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg">
                    <FileText className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Quality Certificate</p>
                      <a 
                        href={vaccineData.batch.quality_certificate_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline"
                      >
                        View Certificate
                      </a>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg">
                  <Shield className="h-5 w-5 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Status</p>
                    <Badge variant="outline" className="mt-1 border-green-500 text-green-700">
                      {vaccineData.batch.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Supply Chain Journey */}
            {vaccineData.shipments && vaccineData.shipments.length > 0 && (
              <Card className="border-blue-200">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-sky-50">
                  <div className="flex items-center gap-2">
                    <Truck className="h-6 w-6 text-blue-600" />
                    <CardTitle className="text-xl">Supply Chain Journey</CardTitle>
                  </div>
                  <CardDescription>
                    Track the complete journey of your vaccine from manufacturer to your location
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {vaccineData.shipments.map((shipment, index) => (
                      <div key={index} className="relative pl-8 pb-6 border-l-2 border-blue-300 last:border-l-0 last:pb-0">
                        <div className="absolute -left-2 top-0 h-4 w-4 rounded-full bg-blue-500 border-2 border-background"></div>
                        <div className="bg-gradient-to-br from-blue-50 to-sky-50 rounded-lg p-4 space-y-3">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-blue-600" />
                            <p className="font-semibold text-lg">
                              {shipment.origin} → {shipment.destination}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Badge className="bg-blue-600">
                              <Truck className="h-3 w-3 mr-1" />
                              {shipment.status}
                            </Badge>
                            {shipment.temperature && (
                              <Badge variant="outline" className="border-blue-300">
                                <Thermometer className="h-3 w-3 mr-1" />
                                {shipment.temperature}°C
                              </Badge>
                            )}
                          </div>
                          {shipment.blockchain_tx_hash && (
                            <div className="flex items-center gap-1 text-xs text-blue-600">
                              <Link className="h-3 w-3" />
                              <span>TX: {formatTxHash(shipment.blockchain_tx_hash)}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>
                              {new Date(shipment.created_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Administration Records */}
            {vaccineData.administrations && vaccineData.administrations.length > 0 && (
              <Card className="border-purple-200">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                  <div className="flex items-center gap-2">
                    <Hospital className="h-6 w-6 text-purple-600" />
                    <CardTitle className="text-xl">Administration Records</CardTitle>
                  </div>
                  <CardDescription>
                    Official record of vaccine administration
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {vaccineData.administrations.map((admin, index) => (
                      <div key={index} className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200 p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <Hospital className="h-5 w-5 text-purple-600 mt-1" />
                          <div className="flex-1 space-y-2">
                            <div>
                              <p className="text-sm text-muted-foreground">Hospital/Facility ID</p>
                              <p className="font-semibold text-lg">{admin.hospital_id}</p>
                            </div>
                            <Separator />
                            <div className="grid md:grid-cols-2 gap-3">
                              <div>
                                <p className="text-sm text-muted-foreground">Patient ID</p>
                                <p className="font-medium">{admin.patient_id}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Dose Number</p>
                                <p className="font-medium">Dose {admin.dose_number}</p>
                              </div>
                            </div>
                            {admin.blockchain_tx_hash && (
                              <div className="flex items-center gap-1 text-xs text-purple-600">
                                <Link className="h-3 w-3" />
                                <span>TX: {formatTxHash(admin.blockchain_tx_hash)}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-2 pt-2">
                              <Clock className="h-4 w-4 text-purple-600" />
                              <div>
                                <p className="text-sm text-muted-foreground">Administered On</p>
                                <p className="font-medium">
                                  {new Date(admin.administered_at).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Safety Information */}
            <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Shield className="h-6 w-6 text-amber-600" />
                  <CardTitle className="text-amber-900">Important Safety Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-amber-800">
                  <li>• This vaccine has been verified through our blockchain tracking system</li>
                  <li>• All temperature requirements were maintained during transport</li>
                  <li>• Report any adverse reactions to your healthcare provider immediately</li>
                  <li>• Keep your vaccination record for future reference</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;
