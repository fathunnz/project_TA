const FurnitureTracker = artifacts.require("FurnitureTracker");

module.exports = function (deployer) {
  deployer.deploy(FurnitureTracker);
};