import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("VaccineTracking", function () {
  it("creates and verifies a vaccine batch", async function () {
    const tracking = await ethers.deployContract("VaccineTracking");
    const [manufacturer] = await ethers.getSigners();

    await tracking.createBatch("batch-1", "B-001", "Demo Vaccine", 1000, 100, 200, "0xhash");

    const batch = await tracking.verifyBatch("batch-1");
    expect(batch.batchNumber).to.equal("B-001");
    expect(batch.vaccineName).to.equal("Demo Vaccine");
    expect(batch.manufacturer).to.equal(manufacturer.address);
    expect(batch.exists).to.equal(true);
    expect(await tracking.getBatchCount()).to.equal(1n);
  });

  it("records a shipment only for an existing batch", async function () {
    const tracking = await ethers.deployContract("VaccineTracking");

    await tracking.createBatch("batch-1", "B-001", "Demo Vaccine", 1000, 100, 200, "0xhash");
    await tracking.createShipment("shipment-1", "batch-1", "Factory", "Hospital", "5C", "0xshipment");

    expect(await tracking.getShipmentCount()).to.equal(1n);
  });
});
