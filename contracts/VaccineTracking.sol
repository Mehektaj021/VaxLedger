// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract VaccineTracking {
    
    struct Batch {
        string batchId;
        string batchNumber;
        string vaccineName;
        address manufacturer;
        uint256 quantity;
        uint256 manufacturingDate;
        uint256 expiryDate;
        string dataHash; // Hash of off-chain data for verification
        uint256 timestamp;
        bool exists;
    }
    
    struct Shipment {
        string shipmentId;
        string batchId;
        address distributor;
        string origin;
        string destination;
        string temperature;
        string dataHash;
        uint256 timestamp;
        bool exists;
    }
    
    struct Administration {
        string administrationId;
        string batchId;
        string patientId;
        address hospital;
        uint256 doseNumber;
        string dataHash;
        uint256 timestamp;
        bool exists;
    }
    
    mapping(string => Batch) public batches;
    mapping(string => Shipment) public shipments;
    mapping(string => Administration) public administrations;
    
    string[] public batchIds;
    string[] public shipmentIds;
    string[] public administrationIds;
    
    event BatchCreated(
        string indexed batchId,
        string batchNumber,
        address indexed manufacturer,
        uint256 timestamp
    );
    
    event ShipmentCreated(
        string indexed shipmentId,
        string indexed batchId,
        address indexed distributor,
        uint256 timestamp
    );
    
    event AdministrationRecorded(
        string indexed administrationId,
        string indexed batchId,
        address indexed hospital,
        uint256 timestamp
    );
    
    modifier onlyManufacturer() {
        require(msg.sender != address(0), "Invalid sender");
        _;
    }
    
    modifier onlyDistributor() {
        require(msg.sender != address(0), "Invalid sender");
        _;
    }
    
    modifier onlyHospital() {
        require(msg.sender != address(0), "Invalid sender");
        _;
    }
    
    function createBatch(
        string memory _batchId,
        string memory _batchNumber,
        string memory _vaccineName,
        uint256 _quantity,
        uint256 _manufacturingDate,
        uint256 _expiryDate,
        string memory _dataHash
    ) public onlyManufacturer {
        require(!batches[_batchId].exists, "Batch already exists");
        require(_expiryDate > _manufacturingDate, "Invalid dates");
        
        batches[_batchId] = Batch({
            batchId: _batchId,
            batchNumber: _batchNumber,
            vaccineName: _vaccineName,
            manufacturer: msg.sender,
            quantity: _quantity,
            manufacturingDate: _manufacturingDate,
            expiryDate: _expiryDate,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            exists: true
        });
        
        batchIds.push(_batchId);
        
        emit BatchCreated(_batchId, _batchNumber, msg.sender, block.timestamp);
    }
    
    function createShipment(
        string memory _shipmentId,
        string memory _batchId,
        string memory _origin,
        string memory _destination,
        string memory _temperature,
        string memory _dataHash
    ) public onlyDistributor {
        require(batches[_batchId].exists, "Batch does not exist");
        require(!shipments[_shipmentId].exists, "Shipment already exists");
        
        shipments[_shipmentId] = Shipment({
            shipmentId: _shipmentId,
            batchId: _batchId,
            distributor: msg.sender,
            origin: _origin,
            destination: _destination,
            temperature: _temperature,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            exists: true
        });
        
        shipmentIds.push(_shipmentId);
        
        emit ShipmentCreated(_shipmentId, _batchId, msg.sender, block.timestamp);
    }
    
    function recordAdministration(
        string memory _administrationId,
        string memory _batchId,
        string memory _patientId,
        uint256 _doseNumber,
        string memory _dataHash
    ) public onlyHospital {
        require(batches[_batchId].exists, "Batch does not exist");
        require(!administrations[_administrationId].exists, "Administration already exists");
        
        administrations[_administrationId] = Administration({
            administrationId: _administrationId,
            batchId: _batchId,
            patientId: _patientId,
            hospital: msg.sender,
            doseNumber: _doseNumber,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            exists: true
        });
        
        administrationIds.push(_administrationId);
        
        emit AdministrationRecorded(_administrationId, _batchId, msg.sender, block.timestamp);
    }
    
    function verifyBatch(string memory _batchId) 
        public 
        view 
        returns (
            string memory batchNumber,
            string memory vaccineName,
            address manufacturer,
            uint256 manufacturingDate,
            uint256 expiryDate,
            string memory dataHash,
            uint256 timestamp,
            bool exists
        ) 
    {
        Batch memory batch = batches[_batchId];
        return (
            batch.batchNumber,
            batch.vaccineName,
            batch.manufacturer,
            batch.manufacturingDate,
            batch.expiryDate,
            batch.dataHash,
            batch.timestamp,
            batch.exists
        );
    }
    
    function getBatchCount() public view returns (uint256) {
        return batchIds.length;
    }
    
    function getShipmentCount() public view returns (uint256) {
        return shipmentIds.length;
    }
    
    function getAdministrationCount() public view returns (uint256) {
        return administrationIds.length;
    }
}
