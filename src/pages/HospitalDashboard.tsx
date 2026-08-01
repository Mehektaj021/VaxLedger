import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Syringe, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useWeb3 } from "@/contexts/Web3Context";
import { WalletConnection } from "@/components/WalletConnection";
import { formatTxHash } from "@/utils/blockchain";
import { getFunctionErrorMessage } from "@/lib/function-error";
import { persistAdministrationRecord, retrieveBatchVerification } from "@/lib/supabase-operations";

interface Administration {
  id: string;
  batchId: string;
  patientId: string;
  doseNumber: number;
  timestamp: string;
  txHash?: string;
}

interface VerificationResult {
  verified: boolean;
  batch?: {
    vaccine_name: string;
    batch_number: string;
    manufacturer: string;
    quantity: number;
    expiry_date: string;
  };
}

const HospitalDashboard = () => {
  const { isConnected, isCorrectNetwork, recordAdministrationOnChain, verifyBatchOnChain } = useWeb3();
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [batchId, setBatchId] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [administrations, setAdministrations] = useState<Administration[]>([]);
  const [administrationData, setAdministrationData] = useState({
    batchId: "",
    patientId: "",
    doseNumber: "",
    healthProfessionalId: "",
  });

  const handleVerify = async () => {
    if (!batchId) {
      toast.error("Please enter a batch ID");
      return;
    }

    setIsVerifying(true);
    try {
      toast.info("Verifying from blockchain...");
      
      // Verify from blockchain (simulated)
      await verifyBatchOnChain(batchId);

      // Fetch from database for details
      const { data: verificationData } = await retrieveBatchVerification(batchId);

      if (verificationData?.success && verificationData?.found) {
        setVerificationResult({
          verified: true,
          batch: verificationData.data as VerificationResult['batch'],
        });
        toast.success("Batch verified from blockchain!");
      } else {
        setVerificationResult({ verified: false });
        toast.error("Batch not found");
      }
    } catch (error: unknown) {
      console.error("Error verifying batch:", error);
      toast.error(await getFunctionErrorMessage(error, "Failed to verify batch"));
      setVerificationResult({ verified: false });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAdminister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!administrationData.batchId || !administrationData.patientId) {
      toast.error("Please fill in required fields");
      return;
    }

    if (!isConnected || !isCorrectNetwork) {
      toast.error("Please connect wallet first");
      return;
    }

    setIsRecording(true);
    const administrationId = `ADM-${Date.now()}`;

    try {
      const offChainData = {
        batch_id: administrationData.batchId,
        patient_id: administrationData.patientId,
        dose_number: parseInt(administrationData.doseNumber) || 1,
        hospital_id: "HOSP-001"
      };

      // Simulate blockchain transaction
      toast.info("Recording administration on blockchain...");
      const { txHash, dataHash } = await recordAdministrationOnChain(offChainData);
      toast.success("Blockchain transaction confirmed!");

      // Store in database
      const { data: persistedData } = await persistAdministrationRecord({
        ...offChainData,
        blockchain_tx_hash: txHash,
        blockchain_data_hash: dataHash
      });

      if (!persistedData) throw new Error("Failed to persist administration record");

      const newAdmin: Administration = {
        id: administrationId,
        batchId: administrationData.batchId,
        patientId: administrationData.patientId,
        doseNumber: parseInt(administrationData.doseNumber) || 1,
        timestamp: new Date().toISOString(),
        txHash,
      };

      setAdministrations([...administrations, newAdmin]);

      toast.success(
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            Administration recorded on blockchain!
          </span>
          <span className="text-xs opacity-70">TX: {formatTxHash(txHash)}</span>
        </div>
      );
      
      setAdministrationData({
        batchId: "",
        patientId: "",
        doseNumber: "",
        healthProfessionalId: "",
      });
    } catch (error: unknown) {
      console.error("Error recording administration:", error);
      toast.error(await getFunctionErrorMessage(error, "Failed to record administration"));
    } finally {
      setIsRecording(false);
    }
  };

  return (
    <DashboardLayout title="Hospital Dashboard" role="hospital">
      <Tabs defaultValue="verify" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
          <TabsTrigger value="verify">Verify Batch</TabsTrigger>
          <TabsTrigger value="administer">Record Administration</TabsTrigger>
        </TabsList>

        <TabsContent value="verify">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Verify Vaccine Batch</CardTitle>
                <CardDescription>
                  Check authenticity using batch ID
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="verifyBatchId">Batch ID</Label>
                  <Input
                    id="verifyBatchId"
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                    placeholder="VXL-1234567890-ABC"
                  />
                </div>
                <Button 
                  onClick={handleVerify} 
                  className="w-full"
                  disabled={isVerifying}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify Batch"
                  )}
                </Button>
              </CardContent>
            </Card>

            {verificationResult && (
              <Card className={verificationResult.verified ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                <CardHeader>
                  <CardTitle>Verification Result</CardTitle>
                </CardHeader>
                <CardContent>
                  {verificationResult.verified ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="h-6 w-6" />
                        <span className="font-semibold">✓ Verified Authentic</span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <p><strong>Vaccine:</strong> {verificationResult.batch.vaccine_name}</p>
                        <p><strong>Batch:</strong> {verificationResult.batch.batch_number}</p>
                        <p><strong>Manufacturer:</strong> {verificationResult.batch.manufacturer}</p>
                        <p><strong>Quantity:</strong> {verificationResult.batch.quantity} doses</p>
                        <p><strong>Expiry:</strong> {verificationResult.batch.expiry_date}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-red-600">
                      <XCircle className="h-6 w-6" />
                      <span className="font-semibold">Not Verified - Batch Not Found</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="administer">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Blockchain Connection</CardTitle>
              <CardDescription>Connect to record administrations on the blockchain</CardDescription>
            </CardHeader>
            <CardContent>
              <WalletConnection />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Record Vaccine Administration</CardTitle>
              <CardDescription>
                Log vaccine administration details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdminister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="adminBatchId">Batch ID *</Label>
                  <Input
                    id="adminBatchId"
                    value={administrationData.batchId}
                    onChange={(e) =>
                      setAdministrationData({ ...administrationData, batchId: e.target.value })
                    }
                    placeholder="VXL-1234567890-ABC"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="patientId">Patient ID *</Label>
                  <Input
                    id="patientId"
                    value={administrationData.patientId}
                    onChange={(e) =>
                      setAdministrationData({ ...administrationData, patientId: e.target.value })
                    }
                    placeholder="PAT-12345"
                    required
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="doseNumber">Dose Number</Label>
                    <Input
                      id="doseNumber"
                      value={administrationData.doseNumber}
                      onChange={(e) =>
                        setAdministrationData({ ...administrationData, doseNumber: e.target.value })
                      }
                      placeholder="1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="healthProfessionalId">Healthcare Professional ID</Label>
                    <Input
                      id="healthProfessionalId"
                      value={administrationData.healthProfessionalId}
                      onChange={(e) =>
                        setAdministrationData({
                          ...administrationData,
                          healthProfessionalId: e.target.value,
                        })
                      }
                      placeholder="DR-789"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={!isConnected || !isCorrectNetwork || isRecording}
                >
                  {isRecording ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Recording on Blockchain...
                    </>
                  ) : (
                    <>
                      <Syringe className="mr-2 h-4 w-4" />
                      Record Administration
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {administrations.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Recent Administrations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {administrations.map((admin) => (
                    <div key={admin.id} className="p-3 rounded-lg border bg-gradient-to-r from-purple-50/50 to-transparent">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">Patient: {admin.patientId}</p>
                          <p className="text-sm text-muted-foreground">Batch: {admin.batchId}</p>
                          <p className="text-sm text-muted-foreground">Dose #{admin.doseNumber}</p>
                          {admin.txHash && (
                            <p className="text-xs text-green-600 mt-1">
                              ✓ TX: {formatTxHash(admin.txHash)}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(admin.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

export default HospitalDashboard;
