import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CounterModule", (m) => {
  const vaccineTracking = m.contract("VaccineTracking");

  return { vaccineTracking };
});
